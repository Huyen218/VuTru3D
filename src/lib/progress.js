import { useSyncExternalStore } from "react";

// Tiến độ của người xem, lưu trong localStorage của trình duyệt (không gửi đi đâu):
//  visited    : id các hành tinh đã ghé trong chương Explorer
//  dailyDates : các ngày (YYYY-MM-DD, giờ địa phương) đã trả lời câu hỏi hôm nay
//  runs       : số lượt chơi 6 câu đã hoàn thành
//  bestScore  : điểm cao nhất của một lượt
const KEY = "cosmos-progress";
const defaults = { visited: [], dailyDates: [], runs: 0, bestScore: 0 };

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {
    /* dữ liệu hỏng hoặc bị chặn: bắt đầu lại từ đầu */
  }
  return { ...defaults };
}

let state = load();
const listeners = new Set();

function commit(next) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* bỏ qua */
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useProgress = () => useSyncExternalStore(subscribe, () => state);

export function markVisited(id) {
  if (state.visited.includes(id)) return;
  commit({ ...state, visited: [...state.visited, id] });
}

export function recordRun(score) {
  commit({ ...state, runs: state.runs + 1, bestScore: Math.max(state.bestScore, score) });
}

export function markDaily(dateStr) {
  if (state.dailyDates.includes(dateStr)) return;
  commit({ ...state, dailyDates: [...state.dailyDates, dateStr].slice(-400) });
}

// ---------- ngày & chuỗi ngày ----------
const pad = (n) => String(n).padStart(2, "0");
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Số nguyên tăng dần theo từng ngày (giờ địa phương), dùng để chọn câu hỏi của hôm nay
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

// Chuỗi hiện tại: đếm lùi các ngày liên tiếp, bắt đầu từ hôm nay (hoặc hôm qua nếu hôm nay chưa trả lời)
export function currentStreak(dates, now = new Date()) {
  const set = new Set(dates);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(dateKey(cursor))) return 0;
  }
  let count = 0;
  while (set.has(dateKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function longestStreak(dates) {
  const days = [...new Set(dates)]
    .sort()
    .map((s) => {
      const [y, m, d] = s.split("-").map(Number);
      return new Date(y, m - 1, d).getTime();
    });
  let best = 0;
  let run = 0;
  days.forEach((time, i) => {
    run = i > 0 && Math.round((time - days[i - 1]) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

// Huy hiệu được tính từ tiến độ (không lưu riêng nên không bao giờ lệch)
export function earnedBadges(progress, totalPlanets, totalQuestions) {
  const streak = longestStreak(progress.dailyDates);
  return {
    explorer: progress.visited.length >= totalPlanets,
    quiz: progress.runs >= 1,
    perfect: progress.bestScore >= totalQuestions,
    streak3: streak >= 3,
    streak7: streak >= 7,
  };
}

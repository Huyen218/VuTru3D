import { useSyncExternalStore } from "react";

// Hành tinh nào người xem đã ghé (chấm nhỏ trên số trang ở chương Explorer).
// Lưu trong localStorage của trình duyệt, không gửi đi đâu.
const KEY = "cosmos-progress";

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.visited)) return { visited: parsed.visited };
    }
  } catch {
    /* dữ liệu hỏng hoặc bị chặn: bắt đầu lại từ đầu */
  }
  return { visited: [] };
}

let state = load();
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useProgress = () => useSyncExternalStore(subscribe, () => state);

export function markVisited(id) {
  if (state.visited.includes(id)) return;
  state = { visited: [...state.visited, id] };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* bỏ qua */
  }
  listeners.forEach((listener) => listener());
}

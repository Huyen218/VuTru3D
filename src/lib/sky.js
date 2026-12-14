// Tính pha Mặt Trăng và ngày của các trận mưa sao băng theo ngày hiện tại.
// Pha trăng dùng chu kỳ trung bình (sai lệch tối đa khoảng nửa ngày so với ngày thật) nên chỉ là ước tính.
const SYNODIC = 29.530588853; // một tháng âm lịch (ngày)
const NEW_MOON_JD = 2451550.1; // tân nguyệt ngày 6/1/2000

const julian = (d) => d.getTime() / 86400000 + 2440587.5;

export const moonAge = (d) => (((julian(d) - NEW_MOON_JD) % SYNODIC) + SYNODIC) % SYNODIC;
export const moonFraction = (age) => (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;

// 8 pha, mỗi pha dài khoảng 3,69 ngày
const PHASES = ["new", "waxingCrescent", "firstQuarter", "waxingGibbous", "full", "waningGibbous", "lastQuarter", "waningCrescent"];
export const moonPhaseKey = (age) => PHASES[Math.floor(((age / SYNODIC) * 8 + 0.5) % 8)];

export function moonInfo(date = new Date()) {
  const age = moonAge(date);
  return { age, fraction: moonFraction(age), waxing: age < SYNODIC / 2, phase: moonPhaseKey(age) };
}

// Ngày (khoảng) gặp pha có tuổi `targetAge` kế tiếp: 0 = trăng non, ~14,77 = trăng tròn
export function nextMoonDate(targetAge, from = new Date()) {
  const days = (targetAge - moonAge(from) + SYNODIC) % SYNODIC;
  return new Date(from.getTime() + days * 86400000);
}
export const FULL_AGE = SYNODIC / 2;

// ---------- mưa sao băng ----------
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Ngày cực đại kế tiếp (hôm nay vẫn tính)
export function nextPeak(shower, now = new Date()) {
  const today = startOfDay(now);
  let peak = new Date(today.getFullYear(), shower.peak[0] - 1, shower.peak[1]);
  if (peak < today) peak = new Date(today.getFullYear() + 1, shower.peak[0] - 1, shower.peak[1]);
  return peak;
}

export const daysUntil = (date, now = new Date()) => Math.round((startOfDay(date) - startOfDay(now)) / 86400000);

// Hôm nay có nằm trong thời gian hoạt động không (có thể vắt qua năm mới)
export function isActive(shower, now = new Date()) {
  const key = (m, d) => m * 100 + d;
  const today = key(now.getMonth() + 1, now.getDate());
  const start = key(shower.start[0], shower.start[1]);
  const end = key(shower.end[0], shower.end[1]);
  return start <= end ? today >= start && today <= end : today >= start || today <= end;
}

// Độ sáng của trăng vào đêm cực đại (tính lúc 22 giờ)
export function moonAtPeak(peakDate) {
  const night = new Date(peakDate.getFullYear(), peakDate.getMonth(), peakDate.getDate(), 22);
  return moonFraction(moonAge(night));
}
export const moonRating = (fraction) => (fraction < 0.25 ? "great" : fraction < 0.6 ? "ok" : "poor");

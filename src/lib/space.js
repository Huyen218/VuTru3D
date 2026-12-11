export const LIGHT_SPEED_KM_S = 299792.458;
export const MS_PER_DAY = 86400000;

// 499 giây -> "8 phút 19 giây"; 14.994 giây -> "4 giờ 10 phút" (theo ngôn ngữ hiện tại)
export function formatLightTime(distanceKm, t) {
  const total = Math.round(distanceKm / LIGHT_SPEED_KM_S);
  if (total < 3600) {
    return t("time.minSec", { m: Math.floor(total / 60), s: total % 60 });
  }
  const h = Math.floor(total / 3600);
  const m = Math.round((total % 3600) / 60);
  return m === 60 ? t("time.hour", { h: h + 1 }) : t("time.hourMin", { h, m });
}

// 57,9 triệu km / 1,43 tỷ km
export function formatDistance(km, t, fmt) {
  if (km >= 1e9) return t("unit.billionKm", { n: fmt(km / 1e9, 2, 2) });
  return t("unit.millionKm", { n: fmt(km / 1e6, 1) });
}

// 88 ngày / 11,86 năm
export function formatYear(days, t, fmt) {
  if (days < 1000) return t("unit.days", { n: fmt(days, 0) });
  const years = days / 365.25;
  return t("unit.years", { n: fmt(years, years < 20 ? 2 : 1) });
}

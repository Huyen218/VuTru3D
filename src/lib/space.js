export const LIGHT_SPEED_KM_S = 299792.458;
export const MS_PER_DAY = 86400000;

// 499 giây -> "8 phút 19 giây"; 14.994 giây -> "4 giờ 10 phút"
export function formatLightTime(distanceKm) {
  const total = Math.round(distanceKm / LIGHT_SPEED_KM_S);
  if (total < 3600) {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m} phút ${s} giây`;
  }
  const h = Math.floor(total / 3600);
  const m = Math.round((total % 3600) / 60);
  return m === 60 ? `${h + 1} giờ` : `${h} giờ ${m} phút`;
}

// Định dạng số kiểu Việt Nam (dấu phẩy thập phân)
export const fmt = (n, maxDigits = 1) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: maxDigits });

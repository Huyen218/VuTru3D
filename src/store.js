// Trạng thái cuộn dùng chung giữa HTML (ScrollTrigger) và cảnh 3D (useFrame).
// Là object thường (không phải React state) để cập nhật mỗi frame mà không render lại.
export const story = {
  total: 0,   // 0..1 toàn trang
  intro: 0,   // 0..1 Trái Đất thu nhỏ -> Hệ Mặt Trời hiện ra
  enter: 0,   // 0..1 camera bay từ toàn cảnh vào hành tinh đầu tiên
  journey: 0, // 0..1 qua 8 "trang" hành tinh
  sEnter: 0,  // 0..1 camera rời hệ Mặt Trời để vào cảnh so sánh kích thước
  scale: 0,   // 0..1 qua 3 "trang" so sánh (Trái Đất, Sao Mộc, Mặt Trời)
  exit: 0,    // 0..1 camera chuyển sang Deep Space
  deep: 0,    // 0..1 qua các "trang" Deep Space
  ending: 0,  // 0..1 chuyển sang màn kết thúc
  ringOpacity: 0.35, // độ đậm đường quỹ đạo (mờ đi khi camera bám sát hành tinh)
  timeScale: 1, // tốc độ quỹ đạo (chậm lại khi camera bám hành tinh)
  // Camera: góc nhìn do người xem kéo chuột, vận tốc và khoảng cách tới vật đang xem (cho hiệu ứng bụi sao)
  lookYaw: 0,
  lookPitch: 0,
  dragging: false,
  focusDist: 10,
  vel: { x: 0, y: 0, z: 0 },
};

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Tiến độ cuộn p (0..1) -> chỉ số hành tinh dạng số thực.
// Mỗi hành tinh "đứng yên" một đoạn (như đọc một trang) rồi mới chuyển sang trang kế.
export function pageFloat(p, n) {
  const k = clamp(p) * n;
  const i = Math.min(Math.floor(k), n - 1);
  if (i >= n - 1) return n - 1;
  return i + smoothstep(0.65, 1, k - i);
}

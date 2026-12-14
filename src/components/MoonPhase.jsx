// Hình Mặt Trăng vẽ bằng SVG theo độ sáng và chiều đầy/khuyết (nhìn từ Bắc bán cầu, trong đó có Việt Nam:
// trăng đang đầy sáng ở bên phải, đang khuyết sáng ở bên trái).
export default function MoonPhase({ fraction, waxing, size = 72, label }) {
  const r = size / 2 - 2;
  const c = size / 2;
  const rx = r * Math.abs(1 - 2 * fraction);
  const crescent = fraction < 0.5;
  // Nửa sáng: cung ngoài bên phải + đường phân chia sáng/tối (hình elip)
  const lit = `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} A ${rx} ${r} 0 0 ${crescent ? 0 : 1} ${c} ${c - r} Z`;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle cx={c} cy={c} r={r} fill="#10162b" stroke="rgba(237,239,247,0.28)" />
      <path d={lit} fill="#e9ecf5" transform={waxing ? undefined : `translate(${size} 0) scale(-1 1)`} />
    </svg>
  );
}

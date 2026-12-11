import { useMemo, useState } from "react";
import { planets, MOON } from "../data/planets";
import { MS_PER_DAY, fmt } from "../lib/space";

const today = () => new Date().toISOString().slice(0, 10);
const toDMY = (iso) => iso.split("-").reverse().join("/");

export default function YouInSpace() {
  const [birth, setBirth] = useState("");
  const [weight, setWeight] = useState("");
  const [copied, setCopied] = useState(false);

  // Số ngày đã sống (null nếu chưa nhập hoặc không hợp lệ)
  const { ageDays, birthError } = useMemo(() => {
    if (!birth) return { ageDays: null, birthError: "" };
    const time = new Date(`${birth}T00:00:00`).getTime();
    if (Number.isNaN(time) || birth < "1900-01-01") return { ageDays: null, birthError: "Ngày sinh không hợp lệ." };
    const days = (Date.now() - time) / MS_PER_DAY;
    if (days < 0) return { ageDays: null, birthError: "Ngày sinh đang ở tương lai!" };
    return { ageDays: days, birthError: "" };
  }, [birth]);

  const kg = useMemo(() => {
    const n = parseFloat(String(weight).replace(",", "."));
    return Number.isFinite(n) && n > 0 && n <= 500 ? n : null;
  }, [weight]);

  const rows = useMemo(
    () => [
      ...planets.map((p) => ({ id: p.id, vi: p.vi, en: p.name, color: p.color, period: p.periodDays, g: p.gravity })),
      { id: MOON.id, vi: MOON.vi, en: MOON.name, color: MOON.color, period: null, g: MOON.gravity },
    ].map((r) => {
      let age = null;
      let next = "";
      if (ageDays !== null && r.period) {
        const years = ageDays / r.period;
        age = `${fmt(years, years < 10 ? 2 : 1)} tuổi`;
        const left = (Math.ceil(years) - years) * r.period;
        next = left < 1 ? "sinh nhật hôm nay!" : `sinh nhật sau ${fmt(Math.ceil(left), 0)} ngày`;
      }
      return {
        ...r,
        age,
        next,
        weight: kg !== null ? `${fmt(kg * r.g, 1)} kg` : null,
        gText: `×${fmt(r.g, 2)}`,
        bar: `${Math.min(100, (r.g / 2.6) * 100)}%`,
      };
    }),
    [ageDays, kg]
  );

  const hasResult = ageDays !== null || kg !== null;

  const buildShareText = () => {
    const lines = [];
    if (ageDays !== null) lines.push(`Mình sinh ngày ${toDMY(birth)} — đã sống ${fmt(Math.floor(ageDays), 0)} ngày.`);
    rows.forEach((r) => {
      const parts = [r.age, r.weight].filter(Boolean);
      if (parts.length) lines.push(`${r.vi}: ${parts.join(" · ")}`);
    });
    lines.push("Thử xem bạn bao nhiêu tuổi ở ngoài vũ trụ:");
    lines.push(window.location.origin);
    return lines.join("\n");
  };

  const share = async () => {
    const text = buildShareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: "Mình ở ngoài vũ trụ", text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      /* người dùng đóng hộp thoại chia sẻ: bỏ qua */
    }
  };

  return (
    <section id="you" className="section you-section">
      <div className="chapter-numeral is-left" data-parallax aria-hidden="true">3</div>

      <div className="you-content">
        <h2>Bạn, ở một hành tinh khác.</h2>

        <p className="you-lead">
          Nhập ngày sinh và cân nặng để xem bạn bao nhiêu tuổi và nặng bao nhiêu
          trên từng hành tinh. Dữ liệu chỉ nằm trên trình duyệt của bạn.
        </p>

        <div className="you-form">
          <label>
            <span>Ngày sinh</span>
            <input
              type="date"
              value={birth}
              min="1900-01-01"
              max={today()}
              onChange={(e) => setBirth(e.target.value)}
            />
          </label>
          <label>
            <span>Cân nặng (kg)</span>
            <input
              type="number"
              inputMode="decimal"
              min="1"
              max="500"
              step="0.1"
              placeholder="vd: 55"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </label>
        </div>

        {birthError && <div className="you-error" role="alert">{birthError}</div>}

        {ageDays !== null && (
          <div className="you-days">
            Bạn đã sống được <strong>{fmt(Math.floor(ageDays), 0)}</strong> ngày trên Trái Đất.
          </div>
        )}

        <div className="you-table">
          <div className="you-row you-head">
            <span>Hành tinh</span>
            <span>Tuổi của bạn</span>
            <span>Cân nặng</span>
          </div>
          {rows.map((r) => (
            <div
              key={r.id}
              className={`you-row ${r.id === "earth" ? "is-home" : ""}`}
              style={{ "--accent": r.color }}
            >
              <span className="you-name">
                <b>{r.vi}</b>
              </span>
              <span className="you-age">
                {r.age ?? "—"}
                {r.next && <small>{r.next}</small>}
              </span>
              <span className="you-weight">
                {r.weight ?? r.gText}
                {r.weight && <small>{r.gText} trọng lực</small>}
                <i style={{ width: r.bar }} />
              </span>
            </div>
          ))}
        </div>

        <p className="you-note">
          Với Sao Mộc, Sao Thổ, Thiên Vương và Hải Vương, trọng lực tính ở mức áp suất
          1 bar (gần với "bề mặt" của khí quyển), vì các hành tinh này không có bề mặt rắn.
        </p>

        <button
          type="button"
          className="primary-button you-share"
          onClick={share}
          disabled={!hasResult}
        >
          {copied ? "Đã sao chép kết quả" : "Chia sẻ kết quả"}
        </button>
      </div>
    </section>
  );
}

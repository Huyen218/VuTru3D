import { useMemo, useState } from "react";
import { planets, MOON } from "../data/planets";
import { useLang } from "../i18n/context";
import { MS_PER_DAY } from "../lib/space";
import Habitability from "../components/Habitability";

const today = () => new Date().toISOString().slice(0, 10);
const toDMY = (iso) => iso.split("-").reverse().join("/");

export default function YouInSpace() {
  const { t, fmt } = useLang();
  const [birth, setBirth] = useState("");
  const [weight, setWeight] = useState("");
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState("age");

  // Số ngày đã sống (null nếu chưa nhập hoặc không hợp lệ)
  const { ageDays, birthError } = useMemo(() => {
    if (!birth) return { ageDays: null, birthError: "" };
    const time = new Date(`${birth}T00:00:00`).getTime();
    if (Number.isNaN(time) || birth < "1900-01-01") return { ageDays: null, birthError: "invalid" };
    const days = (Date.now() - time) / MS_PER_DAY;
    if (days < 0) return { ageDays: null, birthError: "future" };
    return { ageDays: days, birthError: "" };
  }, [birth]);

  const kg = useMemo(() => {
    const n = parseFloat(String(weight).replace(",", "."));
    return Number.isFinite(n) && n > 0 && n <= 500 ? n : null;
  }, [weight]);

  const rows = useMemo(
    () =>
      [
        ...planets.map((p) => ({ id: p.id, name: t(`planet.${p.id}.name`), color: p.color, period: p.periodDays, g: p.gravity })),
        { id: MOON.id, name: t("moon.name"), color: MOON.color, period: null, g: MOON.gravity },
      ].map((r) => {
        let age = null;
        let next = "";
        if (ageDays !== null && r.period) {
          const years = ageDays / r.period;
          age = t("you.age", { n: fmt(years, years < 10 ? 2 : 1) });
          const left = (Math.ceil(years) - years) * r.period;
          next = left < 1 ? t("you.today") : t("you.next", { n: fmt(Math.ceil(left), 0) });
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
    [ageDays, kg, t, fmt]
  );

  const hasResult = ageDays !== null || kg !== null;

  const buildShareText = () => {
    const lines = [];
    if (ageDays !== null) {
      lines.push(t("you.shareBorn", { date: toDMY(birth), n: fmt(Math.floor(ageDays), 0) }));
    }
    rows.forEach((r) => {
      const parts = [r.age, r.weight].filter(Boolean);
      if (parts.length) lines.push(`${r.name}: ${parts.join(" · ")}`);
    });
    lines.push(t("you.shareCta"));
    lines.push(window.location.origin);
    return lines.join("\n");
  };

  const share = async () => {
    const text = buildShareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: t("you.shareTitle"), text });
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
        <h2>{t("you.title")}</h2>

        <p className="you-lead">{t("you.lead")}</p>

        <div className="you-tabs" role="tablist" aria-label={t("hab.tabs")}>
          {[
            ["age", "hab.tabAge"],
            ["live", "hab.tabLive"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`you-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`you-panel-${id}`}
              className={tab === id ? "is-active" : ""}
              onClick={() => setTab(id)}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {tab === "age" ? (
          <div role="tabpanel" id="you-panel-age" aria-labelledby="you-tab-age">
          <div className="you-form">
            <label>
              <span>{t("you.birth")}</span>
              <input
                type="date"
                value={birth}
                min="1900-01-01"
                max={today()}
                onChange={(e) => setBirth(e.target.value)}
              />
            </label>
            <label>
              <span>{t("you.weight")}</span>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                max="500"
                step="0.1"
                placeholder={t("you.weightPh")}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </label>
          </div>

          {birthError && (
            <div className="you-error" role="alert">
              {birthError === "future" ? t("you.errFuture") : t("you.errInvalid")}
            </div>
          )}

          {ageDays !== null && (
            <div className="you-days">{t("you.days", { n: fmt(Math.floor(ageDays), 0) })}</div>
          )}

          <div className="you-table">
            <div className="you-row you-head">
              <span>{t("you.colPlanet")}</span>
              <span>{t("you.colAge")}</span>
              <span>{t("you.colWeight")}</span>
            </div>
            {rows.map((r) => (
              <div
                key={r.id}
                className={`you-row ${r.id === "earth" ? "is-home" : ""}`}
                style={{ "--accent": r.color }}
              >
                <span className="you-name">
                  <b>{r.name}</b>
                </span>
                <span className="you-age">
                  {r.age ?? "—"}
                  {r.next && <small>{r.next}</small>}
                </span>
                <span className="you-weight">
                  {r.weight ?? r.gText}
                  {r.weight && <small>{t("you.gravity", { g: r.gText })}</small>}
                  <i style={{ width: r.bar }} />
                </span>
              </div>
            ))}
          </div>

          <p className="you-note">{t("you.note")}</p>

          <button type="button" className="primary-button you-share" onClick={share} disabled={!hasResult}>
            {copied ? t("you.copied") : t("you.share")}
          </button>
          </div>
        ) : (
          <div role="tabpanel" id="you-panel-live" aria-labelledby="you-tab-live">
            <Habitability />
          </div>
        )}
      </div>
    </section>
  );
}

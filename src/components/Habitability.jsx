import { planets } from "../data/planets";
import { useLang } from "../i18n/context";

// yes / hard / no theo từng tiêu chí, tính từ số liệu hành tinh
const rateTemp = (c) => (c >= -10 && c <= 35 ? "yes" : (c >= -60 && c < -10) || (c > 35 && c <= 60) ? "hard" : "no");
const rateGravity = (g) => (g >= 0.7 && g <= 1.3 ? "yes" : (g >= 0.3 && g < 0.7) || (g > 1.3 && g <= 2) ? "hard" : "no");
const SYMBOL = { yes: "✓", hard: "~", no: "✗" };

export default function Habitability() {
  const { t, fmt } = useLang();

  const hours = (h) => (h < 48 ? t("hab.hours", { n: fmt(h, 1) }) : t("unit.days", { n: fmt(h / 24, 1) }));
  const moons = (p) => (p.moons === 0 ? t("hab.none") : p.moonsPlus ? t("hab.plus", { n: p.moons }) : String(p.moons));

  const [before, after] = t("hab.source", { link: "\u0000" }).split("\u0000");

  return (
    <div className="hab">
      <p className="hab-lead">{t("hab.lead")}</p>

      <div className="hab-list">
        {planets.map((p) => {
          const criteria = [
            { key: "temp", rating: rateTemp(p.meanTempC) },
            { key: "air", rating: p.air },
            { key: "gravity", rating: rateGravity(p.gravity) },
            { key: "solid", rating: p.solid ? "yes" : "no" },
          ];
          return (
            <details key={p.id} className="hab-item" style={{ "--accent": p.color }}>
              <summary>
                <span className="hab-head">
                  <b>{t(`planet.${p.id}.name`)}</b>
                  <span className="hab-temp">{t("hab.degrees", { n: fmt(p.meanTempC, 0) })}</span>
                </span>
                <span className="hab-chips">
                  {criteria.map((c) => (
                    <span
                      key={c.key}
                      className={`hab-chip is-${c.rating}`}
                      aria-label={`${t(`hab.${c.key}`)}: ${t(`hab.state.${c.rating}`)}`}
                    >
                      <span aria-hidden="true">{SYMBOL[c.rating]}</span> {t(`hab.${c.key}`)}
                    </span>
                  ))}
                </span>
              </summary>

              <div className="hab-body">
                <dl>
                  <div>
                    <dt>{t("hab.day")}</dt>
                    <dd>{hours(p.rotationHours)}</dd>
                  </div>
                  <div>
                    <dt>{t("hab.moons")}</dt>
                    <dd>{moons(p)}</dd>
                  </div>
                  <div>
                    <dt>{t("hab.atm")}</dt>
                    <dd>{t(`atm.${p.id}`)}</dd>
                  </div>
                </dl>
                <p className="hab-verdict">{t(`planet.${p.id}.verdict`)}</p>
              </div>
            </details>
          );
        })}
      </div>

      <p className="you-note">
        {before}
        <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" target="_blank" rel="noopener noreferrer">
          {t("hab.sourceName")}
        </a>
        {after}
      </p>
    </div>
  );
}

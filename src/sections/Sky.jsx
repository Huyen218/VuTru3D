import { useMemo } from "react";
import MoonPhase from "../components/MoonPhase";
import { showers } from "../data/sky";
import { useLang } from "../i18n/context";
import {
  FULL_AGE,
  daysUntil,
  isActive,
  moonAtPeak,
  moonInfo,
  moonRating,
  nextMoonDate,
  nextPeak,
} from "../lib/sky";

export default function Sky() {
  const { t, lang } = useLang();

  const { now, moon, items } = useMemo(() => {
    const current = new Date();
    const list = showers
      .map((shower) => {
        const peak = nextPeak(shower, current);
        const fraction = moonAtPeak(peak);
        return { ...shower, peakDate: peak, days: daysUntil(peak, current), active: isActive(shower, current), fraction, rating: moonRating(fraction) };
      })
      .sort((a, b) => a.days - b.days);
    return { now: current, moon: moonInfo(current), items: list };
  }, []);

  const locale = lang === "vi" ? "vi-VN" : "en-US";
  const shortDate = (d) => d.toLocaleDateString(locale, { day: "numeric", month: "long" });
  const longDate = (d) => d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const pct = (f) => Math.round(f * 100);

  const countdown = (days) => (days === 0 ? t("sky.today") : t("sky.inDays", { n: days }));

  const card = (s, featured) => (
    <li key={s.id} className={`sky-card ${s.active ? "is-active" : ""}`}>
      <div className="sky-card-head">
        <b>{t(`sky.${s.id}.name`)}</b>
        <span className="sky-when">
          {s.active && <em className="sky-badge">{t("sky.active")}</em>}
          {countdown(s.days)}
        </span>
      </div>
      <p className="sky-peak">
        {t("sky.peak", { date: shortDate(s.peakDate) })}
        {featured && <> {t("sky.rate", { n: s.zhr })}</>}
      </p>
      <p className={`sky-moon is-${s.rating}`}>
        {t(`sky.moon.${s.rating}`, { n: pct(s.fraction) })}
      </p>
      {featured && (
        <p className="sky-meta">
          {t("sky.radiant", { name: t(`sky.const.${s.radiant}`) })}
          {s.parent && ` ${t(s.parent.kind === "comet" ? "sky.parentComet" : "sky.parentAsteroid", { name: s.parent.name })}`}
        </p>
      )}
    </li>
  );

  return (
    <section id="sky" className="section sky-section">
      <div className="chapter-numeral is-right" data-parallax aria-hidden="true">6</div>

      <div className="sky-content">
        <h2>{t("sky.title")}</h2>
        <p className="sky-lead">{t("sky.lead")}</p>

        <div className="sky-today">
          <MoonPhase
            fraction={moon.fraction}
            waxing={moon.waxing}
            size={84}
            label={t(`sky.phase.${moon.phase}`)}
          />
          <div>
            <small>{longDate(now)}</small>
            <strong>{t(`sky.phase.${moon.phase}`)}</strong>
            <span>{t("sky.lit", { n: pct(moon.fraction) })}</span>
            <span>
              {t("sky.nextFull", { date: shortDate(nextMoonDate(FULL_AGE, now)) })}. {t("sky.nextNew", { date: shortDate(nextMoonDate(0, now)) })}.
            </span>
          </div>
        </div>

        <h3 className="sky-sub">{t("sky.upcoming")}</h3>
        <ul className="sky-list">{items.slice(0, 3).map((s) => card(s, true))}</ul>

        <details className="sky-all">
          <summary>{t("sky.all")}</summary>
          <ul className="sky-list">{items.slice(3).map((s) => card(s, false))}</ul>
        </details>

        <p className="sky-tip">{t("sky.tip")}</p>
        <p className="you-note">
          {t("sky.disclaimer")}{" "}
          <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noopener noreferrer">
            {t("sky.source")}
          </a>
          .
        </p>
      </div>
    </section>
  );
}

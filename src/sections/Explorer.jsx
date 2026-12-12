import { useCallback, useMemo } from "react";
import PagedStage from "../components/PagedStage";
import { planets } from "../data/planets";
import { useLang } from "../i18n/context";
import { formatDistance, formatLightTime, formatYear } from "../lib/space";
import { markVisited, useProgress } from "../lib/progress";

export default function Explorer() {
  const { t, fmt } = useLang();
  const progress = useProgress();
  const handleActive = useCallback((page) => markVisited(page.id), []);

  const pages = useMemo(
    () =>
      planets.map((planet) => {
        // Đặt chữ in đậm vào giữa câu "Ánh sáng ... mất {time} ..." mà vẫn dịch được
        const [before, after] = t("explorer.light", { time: "\u0000" }).split("\u0000");
        return {
          id: planet.id,
          accent: planet.color,
          title: t(`planet.${planet.id}.name`),
          sub: t(`planet.${planet.id}.alt`),
          text: t(`planet.${planet.id}.desc`),
          stats: [
            { value: formatDistance(planet.distanceKm, t, fmt), label: t("explorer.fromSun") },
            { value: t("unit.km", { n: fmt(planet.diameterKm, 0) }), label: t("explorer.diameter") },
            { value: formatYear(planet.periodDays, t, fmt), label: t("explorer.year") },
          ],
          fact: t(`planet.${planet.id}.fact`),
          extra: (
            <p className="planet-light">
              {before}
              <strong>{formatLightTime(planet.distanceKm, t)}</strong>
              {after}
            </p>
          ),
        };
      }),
    [t, fmt]
  );

  const hint = `${t("explorer.hint")} ${t("explorer.visited", { n: progress.visited.length, total: planets.length })}`;

  return (
    <PagedStage
      id="explorer"
      numeral="2"
      pages={pages}
      hint={hint}
      onActive={handleActive}
      visited={progress.visited}
    />
  );
}

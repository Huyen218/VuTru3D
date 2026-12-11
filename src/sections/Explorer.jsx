import PagedStage from "../components/PagedStage";
import { planets } from "../data/planets";
import { formatLightTime } from "../lib/space";

const sentenceCase = (s) => s.charAt(0) + s.slice(1).toLowerCase();

const pages = planets.map((planet) => ({
  id: planet.id,
  accent: planet.color,
  title: planet.vi,
  sub: sentenceCase(planet.name),
  text: planet.description,
  stats: [
    { value: planet.fromSun, label: "Cách Mặt Trời" },
    { value: planet.diameter, label: "Đường kính" },
    { value: planet.year, label: "Một năm dài" },
  ],
  fact: planet.fact,
  extra: (
    <p className="planet-light">
      Ánh sáng từ Mặt Trời mất <strong>{formatLightTime(planet.distanceKm)}</strong> để đến đây.
    </p>
  ),
}));

export default function Explorer() {
  return (
    <PagedStage
      id="explorer"
      numeral="2"
      pages={pages}
      hint="Cuộn để lật trang. Bấm vào hành tinh để đi tới đó."
    />
  );
}

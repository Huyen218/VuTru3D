import { useLang } from "../i18n/context";

export default function SolarSystem() {
  const { t } = useLang();

  return (
    <section id="solar" className="section info-section">
      <div className="chapter-numeral is-left" data-parallax aria-hidden="true">1</div>

      <div className="section-content">
        <h2>{t("solar.title")}</h2>
        <p>{t("solar.text")}</p>
      </div>
    </section>
  );
}

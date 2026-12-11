import { useLang } from "../i18n/context";

export default function Ending() {
  const { t } = useLang();

  return (
    <section id="ending" className="section ending-section">
      <div className="ending-nebula" aria-hidden="true" />
      <div className="ending-content">
        <h2 data-reveal>{t("ending.title")}</h2>

        <p className="ending-lead" data-reveal data-reveal-delay="0.12">
          {t("ending.lead")}
        </p>

        <div className="ending-actions" data-reveal data-reveal-delay="0.24">
          <a href="#home" className="primary-button ending-primary">
            {t("ending.restart")}
          </a>
          <a href="#explorer" className="ending-secondary">
            {t("ending.again")}
          </a>
        </div>

        <footer data-reveal data-reveal-delay="0.36">
          {t("ending.footer")}
        </footer>
      </div>
    </section>
  );
}

import { chapters } from "../data/chapters";
import { useLang } from "../i18n/context";
import LanguageToggle from "./LanguageToggle";

export default function Navbar({ active = 0 }) {
  const { t } = useLang();

  return (
    <nav className="navbar" aria-label={t("nav.label")}>
      <a href="#home" className="logo">
        {t("brand")}
      </a>

      <div className="nav-links">
        {chapters.map((chapter, i) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className={i === active ? "is-active" : ""}
            aria-current={i === active ? "true" : undefined}
          >
            {t(`nav.${chapter.key}`)}
          </a>
        ))}
      </div>

      <div className="nav-right">
        <LanguageToggle />
        <a href="#solar" className="nav-button">
          {t("nav.cta")}
        </a>
      </div>
    </nav>
  );
}

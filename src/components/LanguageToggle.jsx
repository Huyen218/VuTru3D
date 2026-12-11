import { useLang } from "../i18n/context";

export default function LanguageToggle() {
  const { lang, setLang, t } = useLang();

  return (
    <div className="lang-toggle" role="group" aria-label={t("lang.label")}>
      {["vi", "en"].map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={lang === code ? "is-active" : ""}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

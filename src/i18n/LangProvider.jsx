import { useCallback, useEffect, useMemo, useState } from "react";
import { LangContext } from "./context";
import { vi } from "./vi";
import { en } from "./en";

const dictionaries = { vi, en };
const STORAGE_KEY = "cosmos-lang";

function initialLang() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "vi" || saved === "en") return saved;
  } catch {
    /* trình duyệt chặn localStorage: bỏ qua */
  }
  const languages = window.navigator.languages?.length ? window.navigator.languages : [window.navigator.language];
  return languages.some((l) => l?.toLowerCase().startsWith("vi")) ? "vi" : "en";
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* bỏ qua */
    }
  }, []);

  const t = useCallback(
    (key, vars) => {
      let text = dictionaries[lang][key] ?? dictionaries.vi[key] ?? key;
      // Số ít/số nhiều: "nhiều|một" — khi n = 1 thì dùng vế sau
      if (vars && "n" in vars && text.includes("|")) {
        const [many, one] = text.split("|");
        text = Number(vars.n) === 1 ? one : many;
      }
      if (vars) {
        for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, value);
      }
      return text;
    },
    [lang]
  );

  const fmt = useCallback(
    (n, maxDigits = 1, minDigits = 0) =>
      n.toLocaleString(lang === "vi" ? "vi-VN" : "en-US", {
        maximumFractionDigits: maxDigits,
        minimumFractionDigits: minDigits,
      }),
    [lang]
  );

  // Cập nhật thuộc tính lang, tiêu đề và mô tả của trang theo ngôn ngữ
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.desc"));
  }, [lang, t]);

  const value = useMemo(() => ({ lang, setLang, t, fmt }), [lang, setLang, t, fmt]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

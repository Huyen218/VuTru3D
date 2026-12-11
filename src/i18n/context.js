import { createContext, useContext } from "react";

export const LangContext = createContext(null);

// const { lang, setLang, t, fmt } = useLang();
//   t("key", { var: "giá trị" })  -> chuỗi theo ngôn ngữ hiện tại
//   fmt(1234.5, 1)                -> số theo kiểu Việt (1.234,5) hoặc Anh (1,234.5)
export const useLang = () => useContext(LangContext);

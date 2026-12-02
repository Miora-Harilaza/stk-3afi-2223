import { createContext, useContext } from "react";
export type Language = "mg" | "fr";
export const LanguageContext = createContext<Language>("mg");
export function useLanguage() {
  const lang = useContext(LanguageContext);
  return { lang, t: (mg: string, fr: string) => (lang === "mg" ? mg : fr) };
}

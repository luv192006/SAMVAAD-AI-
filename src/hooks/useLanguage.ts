import { useEffect, useState } from "react";
import type { LangCode } from "@/lib/languages";

const KEY = "samvaad-lang";

export function useLanguage() {
  const [lang, setLang] = useState<LangCode>(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem(KEY) as LangCode) || "en";
  });
  useEffect(() => { localStorage.setItem(KEY, lang); }, [lang]);
  return { lang, setLang };
}

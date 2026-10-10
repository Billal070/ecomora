"use client";

import { useLanguage } from "./LanguageProvider";
import { languageNames, type Language } from "@/lib/i18n";

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  const languages: Language[] = ["en", "bn"];

  return (
    <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1" role="group" aria-label="Language selector">
      {languages.map((lang) => (
        <button
          key={lang}
          onClick={() => setLanguage(lang)}
          className={`rounded-full px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            language === lang
              ? "bg-primary text-white"
              : "text-slate hover:text-ink"
          }`}
          aria-pressed={language === lang}
        >
          {languageNames[lang]}
        </button>
      ))}
    </div>
  );
}

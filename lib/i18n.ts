export type Language = "en" | "bn";

export const DEFAULT_LANGUAGE: Language = "en";

export const LANGUAGE_STORAGE_KEY = "ecomora-lang";

export const languageNames: Record<Language, string> = {
  en: "English",
  bn: "বাংলা",
};

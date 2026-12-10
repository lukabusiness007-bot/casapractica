export const legacyLocales = ["sr", "en", "ru", "de", "tr", "zh"] as const;
export const locales = ["sr", "en", "es", "it", "fr", "de", "ru", "tr", "fil", "pt", "ar", "zh", "ja"] as const;
export type Locale = (typeof locales)[number];
export const languageNames: Record<Locale, string> = {
  sr: "Srpski",
  en: "English",
  ru: "Русский",
  de: "Deutsch",
  tr: "Türkçe",
  zh: "中文（简体）",
  es: "Español",
  it: "Italiano",
  fr: "Français",
  fil: "Filipino",
  pt: "Português",
  ar: "العربية",
  ja: "日本語",
};
export const languageTags: Record<Locale, string> = {
  sr: "sr-Latn",
  en: "en",
  ru: "ru",
  de: "de",
  tr: "tr",
  zh: "zh-Hans",
  es: "es",
  it: "it",
  fr: "fr",
  fil: "fil",
  pt: "pt",
  ar: "ar",
  ja: "ja",
};
export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
export function splitLocale(path: string): { locale: Locale; path: string } {
  const match = path.match(new RegExp(`^/(${locales.join("|")})(?=/|\\?|#|$)`));
  return {
    locale: match ? (match[1] as Locale) : "sr",
    path: match ? path.slice(match[0].length) || "/" : path,
  };
}
export function localePath(path: string, locale: Locale): string {
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    /^\/(api|admin|auth\/callback)(\/|\?|$)/.test(path)
  )
    return path;
  const bare = splitLocale(path).path;
  return locale === "sr"
    ? bare
    : `/${locale}${bare === "/" ? "" : bare.startsWith("/") ? bare : `/${bare}`}`;
}

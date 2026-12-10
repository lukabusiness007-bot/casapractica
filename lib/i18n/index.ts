import messages from "./messages.json";
import carpetMessages from "./carpet-messages.json";
import { carpetOnly } from "../public-offer";
import type { Locale } from "./routing";
export type Translator = (source: string) => string;
const legacy = messages as Record<string, Record<string, string>>;
export function dictionary(locale: Locale): Record<string, string> {
  return { ...(legacy[locale] ?? (locale === "sr" ? {} : legacy.en)), ...(carpetOnly ? carpetMessages[locale] : {}) };
}
export function translator(locale: Locale): Translator {
  const translated = dictionary(locale);
  return source => translated[source.replace(/\s+/g, " ").trim()] ?? source;
}

export function publicDictionary(locale: Locale): Record<string, string> {
  return carpetOnly ? carpetMessages[locale] : dictionary(locale);
}

import type { Locale } from "./i18n/routing";

export function carpetMoney(minor: number, locale: Locale) {
  const tags: Partial<Record<Locale, string>> = { sr: "sr-Latn-RS", fil: "fil-PH", pt: "pt-PT", ar: "ar", zh: "zh-CN", ja: "ja-JP" };
  return new Intl.NumberFormat(tags[locale] || locale, { style: "currency", currency: "RSD", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(minor / 100);
}

export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

/** Her iki dilde metin taşıyan alanlar için yardımcı tip */
export type L10n<T = string> = Record<Locale, T>;

export const htmlLang: Record<Locale, string> = { tr: "tr", en: "en" };
export const ogLocale: Record<Locale, string> = { tr: "tr_TR", en: "en_US" };

/** Türkçe/İngilizce sayı biçimi: 0,1 mm (tr) / 0.1 mm (en) */
export function num(locale: Locale, value: number, digits = 1) {
  return new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

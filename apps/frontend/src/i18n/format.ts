import type { Locale } from "./config";

const intlLocale: Record<Locale, string> = { en: "en-GB", nl: "nl-NL" };

export function getFormatters(locale: Locale) {
  const tag = intlLocale[locale];
  const decimal = (digits: number) =>
    new Intl.NumberFormat(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const one = decimal(1);
  const two = decimal(2);
  const integer = new Intl.NumberFormat(tag);
  const percent = new Intl.NumberFormat(tag, { style: "percent" });
  const day = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", year: "numeric" });
  const month = new Intl.DateTimeFormat(tag, { month: "short", year: "numeric" });
  const languages = new Intl.DisplayNames([tag], { type: "language" });

  return {
    one: (n: number) => one.format(n),
    two: (n: number) => two.format(n),
    integer: (n: number) => integer.format(n),
    percent: (n: number) => percent.format(n),
    date: (iso: string) => day.format(new Date(iso)),
    month: (iso: string) => month.format(new Date(iso)),
    language: (code: string) => languages.of(code) ?? code,
  };
}

export function capitalize(text: string) {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

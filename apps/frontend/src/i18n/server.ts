import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { getRoutes } from "@/lib/routes";
import { hasLocale, type Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { nl } from "./dictionaries/nl";

const dictionaries: Record<Locale, Dictionary> = { en, nl };

export async function getI18n() {
  const locale = await lang();
  if (!hasLocale(locale)) notFound();
  return { locale, t: dictionaries[locale], routes: getRoutes(locale) };
}

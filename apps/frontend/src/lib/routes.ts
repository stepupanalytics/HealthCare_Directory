import { localizePath, type Locale } from "@/i18n/config";

/** Locale-free paths. Use `getRoutes(locale)` in components to get prefixed links. */
const paths = {
  home: "/",
  search: "/search",
  emergency: "/emergency",
  howWeRank: "/#rank",
  rankingMethod: "/how-we-rank",
  forClinics: "/for-clinics",
  compare: "/compare",
  saved: "/saved",
  clinicLogin: "/dashboard",
  allCities: "/cities",
  privacy: "/privacy",
  terms: "/terms",
  contact: "/contact",
} as const;

export type Routes = { [K in keyof typeof paths]: string } & {
  city: (slug: string) => string;
  clinic: (slug: string) => string;
  careType: (type: string) => string;
};

export function getRoutes(locale: Locale): Routes {
  const l = (p: string) => localizePath(p, locale);
  const fixed = Object.fromEntries(
    Object.entries(paths).map(([key, path]) => [key, l(path)]),
  ) as { [K in keyof typeof paths]: string };

  return {
    ...fixed,
    city: (slug) => l(`/cities/${slug}`),
    clinic: (slug) => l(`/clinic/${slug}`),
    careType: (type) => l(`/search?type=${encodeURIComponent(type)}`),
  };
}

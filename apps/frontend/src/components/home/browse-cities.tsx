import Link from "next/link";
import { SectionHeader } from "@/components/ui/section-header";
import type { City } from "@/data/home";
import { getI18n } from "@/i18n/server";

export async function BrowseCities({ cities }: { cities: City[] }) {
  const { t, routes } = await getI18n();

  return (
    <section aria-labelledby="cities-title" className="pt-16 pb-6">
      <div className="container-page flex flex-col gap-6">
        <SectionHeader
          id="cities-title"
          title={t.cities.title}
          link={{ href: routes.allCities, label: t.cities.all }}
        />
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          {cities.map((city) => (
            <li key={city.slug}>
              <Link
                href={routes.city(city.slug)}
                className="flex h-full flex-col gap-1 rounded-2xl border border-line bg-surface p-5 text-ink no-underline transition-colors hover:border-brand hover:text-ink"
              >
                <span className="font-display text-lg font-bold">{city.name}</span>
                <span className="text-sm text-ink-muted">{city.province}</span>
                <span className="mt-3 text-sm font-semibold text-brand">
                  {t.cities.view} <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

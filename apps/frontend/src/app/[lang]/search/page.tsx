import type { Metadata } from "next";
import { Pagination } from "@/components/search/pagination";
import { ResultsView } from "@/components/search/results-view";
import { SearchToolbar } from "@/components/search/search-toolbar";
import type { ResultItem } from "@/components/search/types";
import { siteConfig } from "@/config/site";
import { searchMeta, searchResults, sortOptions } from "@/data/search";
import { locales, localizePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    title: `${t.results.heading(searchMeta.city)} — ${siteConfig.name}`,
    alternates: {
      canonical: localizePath("/search", locale),
      languages: Object.fromEntries(locales.map((l) => [l, localizePath("/search", l)])),
    },
  };
}

export default async function SearchPage() {
  const { locale, t, routes } = await getI18n();
  const r = t.results;
  const number = new Intl.NumberFormat(locale === "nl" ? "nl-NL" : "en-GB", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const integer = new Intl.NumberFormat(locale === "nl" ? "nl-NL" : "en-GB");

  const items: ResultItem[] = searchResults.map((c) => {
    const score = number.format(c.score);
    return {
      slug: c.slug,
      name: c.name,
      href: routes.clinic(c.slug),
      telHref: `tel:${c.phone}`,
      careType: t.careTypes.names[c.careType],
      location: `${c.area} · ${r.card.distance(number.format(c.distanceKm))}`,
      score,
      scoreLabel: t.topClinics.scoreLabel(score),
      rating: number.format(c.rating),
      reviews: r.card.reviews(integer.format(c.reviews)),
      openLabel: c.closesAt ? t.topClinics.openUntil(c.closesAt) : t.topClinics.byAppointment,
      isOpenNow: c.closesAt !== null,
      tags: c.tags.map((tag) => t.topClinics.tags[tag]),
      tint: c.tint,
      pin: c.pin,
      callLabel: r.card.callLabel(c.name),
      saveLabel: r.card.save(c.name),
      pinLabel: r.map.pin(c.name, score),
    };
  });

  const { total, pageSize, currentPage, city } = searchMeta;
  const totalPages = Math.ceil(total / pageSize);
  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);

  return (
    <main className="flex flex-1 flex-col">
      <SearchToolbar city={city} />
      <ResultsView
        items={items}
        labels={{
          call: r.card.call,
          profile: r.card.profile,
          compare: r.card.compare,
          score: r.card.score,
          photo: t.topClinics.photo,
          compareHref: routes.compare,
          map: {
            label: r.map.label,
            zoomIn: r.map.zoomIn,
            zoomOut: r.map.zoomOut,
            attribution: r.map.attribution,
          },
          compareBar: r.compareBar,
        }}
        header={
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl">{r.heading(city)}</h1>
              <p className="text-sm text-ink-muted">
                {r.showing(from, to, total)} · {r.sortedBy}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
              {r.sort}
              <select
                name="sort"
                defaultValue="best"
                className="h-10 rounded-[10px] border border-line-strong bg-surface px-3 text-sm font-normal text-ink"
              >
                {sortOptions.map((o) => (
                  <option key={o} value={o}>
                    {r.sortOptions[o]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        }
        footer={
          <Pagination
            current={currentPage}
            total={Math.min(totalPages, 5)}
            hrefFor={(page) => `${routes.search}?page=${page}`}
            labels={r.pagination}
          />
        }
      />
    </main>
  );
}

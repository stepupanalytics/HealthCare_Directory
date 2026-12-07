import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { careTypeIds } from "@/data/home";
import { distanceOptions, ratingOptions } from "@/data/search";
import { getI18n } from "@/i18n/server";
import { FilterBar } from "./filter-bar";

const input =
  "h-11 w-full rounded-[10px] border border-line-strong bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-muted";

export async function SearchToolbar({ city }: { city: string }) {
  const { t, routes } = await getI18n();
  const r = t.results;

  return (
    <div className="z-30 border-b lg:sticky lg:top-0 border-line bg-surface-alt/95 backdrop-blur supports-backdrop-filter:bg-surface-alt/80">
      <div className="container-page flex flex-col gap-3 py-4">
        <form
          action={routes.search}
          method="get"
          role="search"
          aria-label={t.search.label}
          className="grid gap-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto]"
        >
          <label className="flex flex-col">
            <span className="sr-only">{t.search.careType}</span>
            <select name="type" defaultValue="" className={input}>
              <option value="">{r.allTypes}</option>
              {careTypeIds.map((id) => (
                <option key={id} value={id}>
                  {t.careTypes.names[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col">
            <span className="sr-only">{t.search.location}</span>
            <input
              name="location"
              type="text"
              defaultValue={city}
              autoComplete="postal-code"
              placeholder={t.search.locationPlaceholder}
              className={input}
            />
          </label>
          <Button type="submit">
            <Search size={16} />
            {r.update}
          </Button>
        </form>

        <FilterBar
          initialToggles={["openNow"]}
          labels={{
            label: r.filters.label,
            toggles: [
              { value: "openNow", label: r.filters.openNow },
              { value: "saturday", label: r.filters.saturday },
              { value: "evening", label: r.filters.evening },
              { value: "wheelchair", label: r.filters.wheelchair },
              { value: "newPatients", label: r.filters.newPatients },
            ],
            ratingAny: r.filters.ratingAny,
            ratings: ratingOptions.map((v) => ({ value: v, label: r.filters.rating(v) })),
            distanceAny: r.filters.distanceAny,
            distances: distanceOptions.map((v) => ({ value: v, label: r.filters.distance(v) })),
            all: r.filters.all,
            clear: r.filters.clear,
          }}
        />
      </div>
    </div>
  );
}

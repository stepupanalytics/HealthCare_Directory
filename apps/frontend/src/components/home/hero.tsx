import { Chip, ChipLink } from "@/components/ui/chip";
import { filterIds, filterQuery } from "@/data/home";
import { getI18n } from "@/i18n/server";
import { SearchForm } from "./search-form";

export async function Hero() {
  const { t, routes } = await getI18n();

  return (
    <section aria-labelledby="hero-title" className="bg-surface-hero pt-18 pb-16">
      <div className="container-page flex flex-col gap-8">
        <div className="flex max-w-190 flex-col gap-4">
          <Chip tone="brand" className="self-start">
            {t.hero.badge}
          </Chip>
          <h1
            id="hero-title"
            className="text-4xl leading-[1.05] sm:text-5xl lg:text-[56px]"
          >
            {t.hero.title}
          </h1>
          <p className="text-lg leading-[1.55] text-ink-muted sm:text-[19px]">
            {t.hero.subtitle}
          </p>
        </div>

        <SearchForm />

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-medium text-ink-muted">{t.hero.popular}</span>
          {filterIds.map((id) => (
            <ChipLink key={id} href={`${routes.search}?${filterQuery[id]}`}>
              {t.filters[id]}
            </ChipLink>
          ))}
          <ChipLink href={routes.emergency}>{t.filters.emergency}</ChipLink>
        </div>
      </div>
    </section>
  );
}

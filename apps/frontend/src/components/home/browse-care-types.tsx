import { ButtonLink } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import type { CareTypeId } from "@/data/home";
import { getI18n } from "@/i18n/server";

export async function BrowseCareTypes({ careTypes }: { careTypes: readonly CareTypeId[] }) {
  const { t, routes } = await getI18n();

  return (
    <section aria-labelledby="care-types-title" className="py-10">
      <div className="container-page flex flex-col gap-6">
        <SectionHeader id="care-types-title" title={t.careTypes.title} />
        <ul className="flex flex-wrap gap-3">
          {careTypes.map((id) => (
            <li key={id}>
              <ButtonLink href={routes.careType(id)} variant="outline" shape="pill">
                {t.careTypes.names[id]}
              </ButtonLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { SectionHeader } from "@/components/ui/section-header";
import type { ClinicSummary } from "@/data/home";
import { getI18n } from "@/i18n/server";
import { ClinicCard } from "./clinic-card";

export async function TopClinics({
  city,
  citySlug,
  clinics,
}: {
  city: string;
  citySlug: string;
  clinics: ClinicSummary[];
}) {
  const { t, routes } = await getI18n();

  return (
    <section aria-labelledby="top-clinics-title" className="pt-10 pb-18">
      <div className="container-page flex flex-col gap-6">
        <SectionHeader
          id="top-clinics-title"
          title={t.topClinics.title(city)}
          link={{ href: routes.city(citySlug), label: t.topClinics.seeAll(city) }}
        />
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
          {clinics.map((clinic) => (
            <li key={clinic.slug}>
              <ClinicCard
                clinic={clinic}
                href={routes.clinic(clinic.slug)}
                t={t.topClinics}
                careTypeName={t.careTypes.names[clinic.careType]}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

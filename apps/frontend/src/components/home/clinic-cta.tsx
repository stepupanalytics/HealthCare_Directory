import { ButtonLink } from "@/components/ui/button";
import { getI18n } from "@/i18n/server";

export async function ClinicCta() {
  const { t, routes } = await getI18n();

  return (
    <section aria-labelledby="clinic-cta-title" className="py-18">
      <div className="container-page">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-brand-deep p-8 sm:p-12">
          <div className="flex max-w-155 flex-col gap-2.5">
            <h2 id="clinic-cta-title" className="text-[30px] text-on-brand">
              {t.cta.title}
            </h2>
            <p className="text-[17px] leading-[1.55] text-on-brand-muted">{t.cta.body}</p>
          </div>
          <ButtonLink href={routes.forClinics} variant="inverse">
            {t.cta.button}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

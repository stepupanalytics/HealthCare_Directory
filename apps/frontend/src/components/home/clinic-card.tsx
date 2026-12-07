import Link from "next/link";
import { Star } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import { ScoreBadge } from "@/components/ui/score-badge";
import type { ClinicSummary, ClinicTint } from "@/data/home";
import type { Dictionary } from "@/i18n/dictionaries/en";

const tintClass: Record<ClinicTint, string> = {
  green: "bg-tint-green",
  blue: "bg-tint-blue",
  sand: "bg-tint-sand",
};

export function ClinicCard({
  clinic,
  href,
  t,
  careTypeName,
}: {
  clinic: ClinicSummary;
  href: string;
  t: Dictionary["topClinics"];
  careTypeName: string;
}) {
  return (
    <Link
      href={href}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink no-underline transition-shadow hover:text-ink hover:shadow-card"
    >
      {/* Photo placeholder until practice images are available */}
      <div className={`flex h-37.5 items-end justify-between gap-2 p-3 ${tintClass[clinic.tint]}`}>
        <Chip tone="overlay">{t.photo}</Chip>
        <Chip tone="overlay" className="font-semibold text-brand">
          {careTypeName}
        </Chip>
      </div>

      <div className="flex flex-col gap-2.5 p-4.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg">{clinic.name}</h3>
            <span className="text-sm text-ink-muted">{clinic.area}</span>
          </div>
          <ScoreBadge score={clinic.score} label={t.scoreLabel(clinic.score)} />
        </div>

        <p className="flex items-center gap-1.5 text-sm">
          <Star fill="currentColor" size={16} className="text-rating" />
          <b>{clinic.rating}</b>
          <span className="text-ink-muted">{t.reviews(clinic.reviews)}</span>
        </p>

        <div className="flex flex-wrap gap-2">
          <Chip tone="success">
            {clinic.closesAt ? t.openUntil(clinic.closesAt) : t.byAppointment}
          </Chip>
          <Chip>{t.tags[clinic.tag]}</Chip>
        </div>
      </div>
    </Link>
  );
}

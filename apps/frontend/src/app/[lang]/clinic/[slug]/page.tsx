import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Phone, Star } from "lucide-react";
import { AccessList } from "@/components/clinic/access-list";
import { AppointmentForm } from "@/components/clinic/appointment-form";
import { ContactCard } from "@/components/clinic/contact-card";
import { Gallery } from "@/components/clinic/gallery";
import { HeaderActions } from "@/components/clinic/header-actions";
import { LocationCard } from "@/components/clinic/location-card";
import { NearbyClinics } from "@/components/clinic/nearby-clinics";
import { OpeningHours } from "@/components/clinic/opening-hours";
import { ReviewDialog } from "@/components/clinic/review-dialog";
import { ReviewsSection } from "@/components/clinic/reviews-section";
import { ScoreCard } from "@/components/clinic/score-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonClasses } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Panel } from "@/components/ui/panel";
import { siteConfig } from "@/config/site";
import { accessIds, clinicSlugs, getClinicDetail, getNearbyClinics } from "@/data/clinic";
import { maxReviewTags, minMentionCount, reviewTagsByCareType } from "@/data/review-tags";
import { locales, localizePath } from "@/i18n/config";
import { capitalize, getFormatters } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/cn";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export function generateStaticParams() {
  return clinicSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/clinic/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const clinic = getClinicDetail(slug);
  if (!clinic) return {};
  const { locale, t } = await getI18n();
  const path = `/clinic/${slug}`;
  return {
    title: `${clinic.name} — ${siteConfig.name}`,
    description: `${t.careTypes.names[clinic.careType]} · ${clinic.street}, ${clinic.city}`,
    alternates: {
      canonical: localizePath(path, locale),
      languages: Object.fromEntries(locales.map((l) => [l, localizePath(path, l)])),
    },
  };
}

export default async function ClinicPage({ params }: PageProps<"/[lang]/clinic/[slug]">) {
  const { slug } = await params;
  const clinic = getClinicDetail(slug);
  if (!clinic) notFound();

  const { locale, t, routes } = await getI18n();
  const c = t.clinic;
  const f = getFormatters(locale);

  const score = f.one(clinic.score);
  const address = `${clinic.street}, ${clinic.postcode} ${clinic.city}`;
  const plural = t.careTypes.plural[clinic.careType];
  const telHref = `tel:${clinic.phone}`;
  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

  const mentions = clinic.mentions
    .filter((m) => m.count >= minMentionCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const nearby = getNearbyClinics(clinic.slug).map((n) => {
    const s = f.one(n.score);
    return {
      slug: n.slug,
      name: n.name,
      href: routes.clinic(n.slug),
      careType: t.careTypes.names[n.careType],
      score: s,
      scoreLabel: t.topClinics.scoreLabel(s),
      meta: `${f.one(n.rating)} · ${t.results.card.distance(f.one(n.distanceKm))}`,
    };
  });

  return (
    <main className="flex flex-1 flex-col">
      <div className="container-page flex flex-col gap-6 py-6">
        <Breadcrumbs
          label={c.breadcrumb}
          items={[
            { label: c.home, href: routes.home },
            { label: capitalize(c.inCity(plural, clinic.city)), href: routes.city(clinic.citySlug) },
            { label: clinic.name },
          ]}
        />

        <Gallery
          tints={clinic.tints}
          label={c.gallery}
          coverLabel={c.coverPhoto}
          moreLabel={c.morePhotos(clinic.photoCount - 4)}
        />

        <header className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex min-w-0 flex-col gap-3">
            <ul className="flex flex-wrap gap-2">
              {clinic.services.map((s) => (
                <li key={s}>
                  <Chip>{t.careTypes.names[s]}</Chip>
                </li>
              ))}
              {clinic.verified && (
                <li>
                  <Chip tone="success">
                    <BadgeCheck size={14} />
                    {c.verified}
                  </Chip>
                </li>
              )}
            </ul>
            <h1 className="text-3xl leading-tight sm:text-[44px]">{clinic.name}</h1>
            <p className="text-ink-muted">
              {address} · {clinic.neighbourhood}
            </p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 font-semibold",
                  clinic.closesAt ? "text-success-ink" : "text-ink-soft",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("size-2 rounded-full", clinic.closesAt ? "bg-success-ink" : "bg-ink-muted")}
                />
                {clinic.closesAt ? c.openNow : t.topClinics.byAppointment}
              </span>
              {clinic.closesAt && <span className="text-ink-muted">{c.until(clinic.closesAt)}</span>}
              <span aria-hidden="true" className="text-line-strong">|</span>
              <span className="inline-flex items-center gap-1">
                <Star size={16} fill="currentColor" className="text-rating" />
                <b>{f.one(clinic.rating)}</b>
                <span className="text-ink-muted">{c.reviewCount(f.integer(clinic.reviews))}</span>
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={telHref} className={buttonClasses({ size: "sm" }, "lg:hidden")}>
              <Phone size={16} />
              {c.actions.call(clinic.phoneDisplay)}
            </a>
            <HeaderActions
              labels={{ save: c.save, saved: c.saved, compare: c.compare, comparing: c.comparing }}
            />
          </div>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <ScoreCard
              score={score}
              scoreAria={t.topClinics.scoreLabel(score)}
              scoreTitle={c.score.title}
              verdict={c.score.labels[clinic.scoreLabel]}
              rank={c.score.rank(clinic.rankPct, clinic.city)}
              bars={[
                {
                  label: c.score.weighted(f.integer(clinic.reviews)),
                  value: f.two(clinic.weightedRating),
                  ratio: clinic.weightedRating / 5,
                },
                {
                  label: c.score.completeness,
                  value: f.percent(clinic.completeness),
                  ratio: clinic.completeness,
                },
              ]}
              howLabel={c.score.how}
              howHref={routes.rankingMethod}
              ratingsTitle={c.ratings.title}
              distribution={clinic.distribution.map((count, i) => ({
                stars: 5 - i,
                starsLabel: c.ratings.stars(5 - i),
                count,
                countLabel: f.integer(count),
              }))}
              readAllLabel={c.ratings.readAll}
              reviewsHref="#reviews"
            />

            {mentions.length > 0 && (
              <Panel id="mentions" title={c.mentions.title}>
                <ul className="flex flex-wrap gap-2">
                  {mentions.map((m) => (
                    <li
                      key={m.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-surface-chip px-3 py-1.5 text-[13px] font-medium text-ink-soft"
                    >
                      {c.mentions.items[m.id]}
                      <span className="text-ink-muted tabular-nums">· {f.integer(m.count)}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}

            <ReviewsSection
              labels={{
                title: c.reviews.title,
                showAll: c.reviews.showAll(f.integer(clinic.reviews)),
                verified: c.reviews.verified,
                reply: c.reviews.reply,
              }}
              summary={{
                rating: f.one(clinic.rating),
                ratingValue: clinic.rating,
                ratingLabel: c.reviews.rated(clinic.rating),
                count: c.reviewCount(f.integer(clinic.reviews)),
              }}
              reviews={clinic.reviewItems.map((r) => ({
                id: r.id,
                author: r.author,
                initials: initials(r.author),
                rating: r.rating,
                ratingLabel: c.reviews.rated(r.rating),
                date: f.date(r.date),
                dateTime: r.date,
                lang: r.lang,
                text: r.text,
                verified: r.verified,
                helpfulLabel: c.reviews.helpful(r.helpful),
                tags: r.tags.map((tag) => c.mentions.items[tag]),
                reply: r.reply,
              }))}
              writeAction={
                <ReviewDialog
                  maxTags={maxReviewTags}
                  tagOptions={reviewTagsByCareType[clinic.careType].map((id) => ({
                    id,
                    label: c.mentions.items[id],
                  }))}
                  labels={{
                    ...c.reviewForm,
                    trigger: c.reviews.write,
                    title: c.reviewForm.title(clinic.name),
                    tagsHint: c.reviewForm.tagsHint(maxReviewTags),
                  }}
                />
              }
            />

            <Panel
              id="info"
              title={c.info.title}
              tone="tinted"
              aside={
                <Chip tone="brand">
                  <BadgeCheck size={14} />
                  {c.info.provided(f.month(clinic.infoUpdated))}
                </Chip>
              }
            >
              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-[13px] font-semibold text-ink-muted">{c.info.newClients}</dt>
                  <dd
                    className={cn(
                      "mt-1 font-semibold",
                      clinic.acceptingNew ? "text-success-ink" : "text-ink-soft",
                    )}
                  >
                    {clinic.acceptingNew ? c.info.accepting : c.info.notAccepting}
                  </dd>
                </div>
                <div>
                  <dt className="text-[13px] font-semibold text-ink-muted">{c.info.languages}</dt>
                  <dd className="mt-1">{clinic.languages.map(f.language).join(", ")}</dd>
                </div>
                <div>
                  <dt className="text-[13px] font-semibold text-ink-muted">{c.info.insurers}</dt>
                  <dd className="mt-1">{clinic.insurers.join(", ")}</dd>
                </div>
                {clinic.emergency && (
                  <div>
                    <dt className="text-[13px] font-semibold text-ink-muted">{c.info.emergency}</dt>
                    <dd className="mt-1">{clinic.emergency[locale]}</dd>
                  </div>
                )}
              </dl>
            </Panel>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel id="hours" title={c.hours.title}>
                <OpeningHours
                  todayLabel={c.hours.today}
                  rows={clinic.hours.map((h, i) => ({
                    day: c.hours.days[i],
                    hours: h ? `${h[0]} – ${h[1]}` : c.hours.closed,
                    closed: h === null,
                  }))}
                />
              </Panel>

              <Panel id="access" title={c.access.title}>
                <AccessList
                  items={accessIds.map((id) => ({
                    label: c.access.items[id],
                    status: clinic.access[id],
                    statusLabel: c.access.status[clinic.access[id]],
                  }))}
                />
                <dl className="mt-5 flex flex-col gap-3 border-t border-line pt-5 text-[15px] leading-relaxed">
                  <div>
                    <dt className="inline font-semibold">{c.access.parking}: </dt>
                    <dd className="inline text-ink-soft">{clinic.parking[locale]}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">{c.access.transport}: </dt>
                    <dd className="inline text-ink-soft">{clinic.transport[locale]}</dd>
                  </div>
                </dl>
              </Panel>
            </div>

            <LocationCard
              title={c.location.title}
              address={address}
              directionsLabel={c.location.directions}
              directionsHref={directionsHref}
              newTabLabel={c.actions.newTab}
            />

            <NearbyClinics title={c.nearby.title(plural)} items={nearby} />

            <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5 text-sm text-ink-muted">
              <span>
                {c.meta.updated(f.date(clinic.lastUpdated))} · {c.meta.source}
              </span>
              <Link href={routes.forClinics} className="font-semibold underline underline-offset-4">
                {c.meta.claim}
              </Link>
              <Link href={routes.contact} className="font-semibold underline underline-offset-4">
                {c.meta.report}
              </Link>
            </footer>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
            <ContactCard
              telHref={telHref}
              callLabel={c.actions.call(clinic.phoneDisplay)}
              bookingUrl={clinic.bookingUrl}
              bookLabel={c.actions.book}
              website={clinic.website}
              websiteLabel={c.actions.website}
              newTabLabel={c.actions.newTab}
            />
            <AppointmentForm labels={c.request} />
          </aside>
        </div>
      </div>
    </main>
  );
}

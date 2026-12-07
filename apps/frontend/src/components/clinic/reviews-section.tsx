import type { ReactNode } from "react";
import { BadgeCheck, MessageSquareReply, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import type { Locale } from "@/i18n/config";

export type ReviewView = {
  id: string;
  author: string;
  initials: string;
  rating: number;
  ratingLabel: string;
  date: string;
  dateTime: string;
  lang: Locale;
  text: string;
  verified: boolean;
  helpfulLabel: string;
  tags: string[];
  reply?: string;
};

export function ReviewsSection({
  labels,
  summary,
  reviews,
  writeAction,
}: {
  labels: { title: string; showAll: string; verified: string; reply: string };
  summary: { rating: string; ratingValue: number; ratingLabel: string; count: string };
  reviews: ReviewView[];
  writeAction: ReactNode;
}) {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="scroll-mt-6 rounded-2xl border border-line bg-surface p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="reviews-title" className="text-xl">
            {labels.title}
          </h2>
          <p className="flex items-center gap-2 text-sm">
            <b className="font-display text-base">{summary.rating}</b>
            <RatingStars rating={summary.ratingValue} label={summary.ratingLabel} size={14} />
            <span className="text-ink-muted">{summary.count}</span>
          </p>
        </div>
        {writeAction}
      </div>

      <ul className="mt-5 flex flex-col divide-y divide-line">
        {reviews.map((r) => (
          <li key={r.id} className="py-5 first:pt-0 last:pb-0">
            <article aria-label={r.author} className="flex flex-col gap-2.5">
              <header className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-tint-ink"
                >
                  {r.initials}
                </span>
                <div className="flex min-w-0 flex-col">
                  <p className="flex flex-wrap items-center gap-x-2 font-semibold">
                    {r.author}
                    {r.verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-success-ink">
                        <BadgeCheck size={14} />
                        {labels.verified}
                      </span>
                    )}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-ink-muted">
                    <RatingStars rating={r.rating} label={r.ratingLabel} size={13} />
                    <time dateTime={r.dateTime}>{r.date}</time>
                  </p>
                </div>
              </header>

              <p lang={r.lang} className="text-[15px] leading-relaxed text-ink-soft">
                {r.text}
              </p>

              {r.tags.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {r.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-md bg-surface-chip px-2 py-0.5 text-xs font-medium text-ink-soft"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              )}

              {r.reply && (
                <div className="ml-4 flex flex-col gap-1 rounded-xl border-l-2 border-brand bg-surface-alt px-4 py-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-brand">
                    <MessageSquareReply size={14} />
                    {labels.reply}
                  </p>
                  <p lang={r.lang} className="text-sm text-ink-soft">
                    {r.reply}
                  </p>
                </div>
              )}

              <button
                type="button"
                className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium text-ink-muted hover:text-brand"
              >
                <ThumbsUp size={14} />
                {r.helpfulLabel}
              </button>
            </article>
          </li>
        ))}
      </ul>

      <Button variant="outline" className="mt-6 w-full">
        {labels.showAll}
      </Button>
    </section>
  );
}

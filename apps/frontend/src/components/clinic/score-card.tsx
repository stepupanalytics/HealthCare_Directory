import Link from "next/link";
import { ArrowDown } from "lucide-react";

type Bar = { label: string; value: string; ratio: number };

function Meter({ label, value, ratio }: Bar) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        className="h-2 overflow-hidden rounded-full bg-surface-chip"
      >
        <div className="h-full rounded-full bg-brand" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export function ScoreCard({
  score,
  scoreAria,
  scoreTitle,
  verdict,
  rank,
  bars,
  howLabel,
  howHref,
  ratingsTitle,
  distribution,
  readAllLabel,
  reviewsHref,
}: {
  score: string;
  scoreAria: string;
  scoreTitle: string;
  verdict: string;
  rank: string;
  bars: Bar[];
  howLabel: string;
  howHref: string;
  ratingsTitle: string;
  distribution: { stars: number; starsLabel: string; count: number; countLabel: string }[];
  readAllLabel: string;
  reviewsHref: string;
}) {
  const max = Math.max(...distribution.map((d) => d.count), 1);

  return (
    <div className="grid gap-8 rounded-2xl border border-line bg-surface p-6 md:grid-cols-2 md:gap-10">
      <section aria-labelledby="score-title" className="flex flex-col gap-5">
        <h2 id="score-title" className="text-xl">
          {scoreTitle}
        </h2>
        <div className="flex items-center gap-4">
          <span
            aria-label={scoreAria}
            className="inline-flex size-16 items-center justify-center rounded-2xl bg-brand font-display text-[28px] font-bold text-on-brand"
          >
            {score}
          </span>
          <div>
            <p className="font-display text-lg font-bold">{verdict}</p>
            <p className="text-sm text-ink-muted">{rank}</p>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          {bars.map((bar) => (
            <Meter key={bar.label} {...bar} />
          ))}
        </div>
        <Link href={howHref} className="text-sm font-semibold underline underline-offset-4">
          {howLabel}
        </Link>
      </section>

      <section aria-labelledby="ratings-title" className="flex flex-col gap-5">
        <h2 id="ratings-title" className="text-xl">
          {ratingsTitle}
        </h2>
        <dl className="flex flex-col gap-2.5">
          {distribution.map((d) => (
            <div key={d.stars} className="grid grid-cols-[2.25rem_1fr_2.5rem] items-center gap-3 text-sm">
              <dt>
                <span aria-hidden="true">{d.stars}★</span>
                <span className="sr-only">{d.starsLabel}</span>
              </dt>
              <dd className="h-2 overflow-hidden rounded-full bg-surface-chip">
                <div
                  className="h-full rounded-full bg-rating"
                  style={{ width: `${Math.max((d.count / max) * 100, d.count ? 2 : 0)}%` }}
                />
              </dd>
              <dd className="text-right text-ink-muted tabular-nums">{d.countLabel}</dd>
            </div>
          ))}
        </dl>
        <a
          href={reviewsHref}
          className="inline-flex items-center gap-1 self-start text-sm font-semibold underline underline-offset-4"
        >
          {readAllLabel}
          <ArrowDown size={14} />
        </a>
      </section>
    </div>
  );
}

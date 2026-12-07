"use client";

import Link from "next/link";
import { Heart, Phone, Star } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ResultItem, ResultsLabels } from "./types";

const tintClass = {
  green: "bg-tint-green",
  blue: "bg-tint-blue",
  sand: "bg-tint-sand",
} as const;

export function ResultCard({
  item,
  labels,
  active,
  saved,
  compared,
  onActivate,
  onToggleSave,
  onToggleCompare,
}: {
  item: ResultItem;
  labels: ResultsLabels;
  active: boolean;
  saved: boolean;
  compared: boolean;
  onActivate: (slug: string | null) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
}) {
  const titleId = `result-${item.slug}`;

  return (
    <article
      aria-labelledby={titleId}
      onMouseEnter={() => onActivate(item.slug)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(item.slug)}
      className={cn(
        "group relative flex flex-col gap-4 rounded-2xl border bg-surface p-4 transition-[border-color,box-shadow] sm:flex-row sm:gap-5",
        active ? "border-brand shadow-card" : "border-line hover:border-line-strong",
      )}
    >
      <div
        className={cn(
          "relative flex h-36 shrink-0 items-end rounded-xl p-2.5 sm:h-auto sm:w-36 xl:w-40",
          tintClass[item.tint],
        )}
      >
        <span className="rounded-full bg-surface/90 px-2.5 py-1 text-xs font-medium text-ink-soft">
          {labels.photo}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-semibold tracking-wide text-brand uppercase">
              {item.careType}
            </span>
            <h3 id={titleId} className="text-lg leading-snug">
              <Link
                href={item.href}
                className="text-ink no-underline hover:text-brand"
              >
                {item.name}
              </Link>
            </h3>
            <p className="text-sm text-ink-muted">{item.location}</p>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span
              aria-label={item.scoreLabel}
              className="inline-flex h-12 min-w-12 items-center justify-center rounded-xl bg-brand px-2 font-display text-lg font-bold text-on-brand"
            >
              {item.score}
            </span>
            <span aria-hidden="true" className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              {labels.score}
            </span>
          </div>
        </div>

        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1">
            <Star fill="currentColor" size={15} className="text-rating" />
            <b className="font-semibold">{item.rating}</b>
            <span className="text-ink-muted">({item.reviews})</span>
          </span>
          <span aria-hidden="true" className="text-line-strong">|</span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-medium",
              item.isOpenNow ? "text-success-ink" : "text-ink-soft",
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", item.isOpenNow ? "bg-success-ink" : "bg-ink-muted")}
            />
            {item.openLabel}
          </span>
        </p>

        {item.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-md bg-surface-chip px-2 py-0.5 text-xs font-medium text-ink-soft"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <a
            href={item.telHref}
            aria-label={item.callLabel}
            className={buttonClasses({ size: "sm" })}
          >
            <Phone size={16} />
            {labels.call}
          </a>
          <Link href={item.href} className={buttonClasses({ variant: "outline", size: "sm" })}>
            {labels.profile}
          </Link>

          <label
            className={cn(
              "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border px-3.5 text-sm font-medium transition-colors",
              compared
                ? "border-brand bg-brand-soft text-brand-tint-ink"
                : "border-line-strong bg-surface text-ink hover:bg-surface-hover",
            )}
          >
            <input
              type="checkbox"
              checked={compared}
              onChange={() => onToggleCompare(item.slug)}
              className="size-4 accent-brand"
            />
            {labels.compare}
          </label>

          <button
            type="button"
            aria-pressed={saved}
            aria-label={item.saveLabel}
            onClick={() => onToggleSave(item.slug)}
            className={cn(
              "ml-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-[10px] border transition-colors",
              saved
                ? "border-brand bg-brand-soft text-brand"
                : "border-line-strong bg-surface text-ink-soft hover:bg-surface-hover hover:text-brand",
            )}
          >
            <Heart size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}

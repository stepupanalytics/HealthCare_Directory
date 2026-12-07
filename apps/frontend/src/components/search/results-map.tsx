"use client";

import Link from "next/link";
import { Minus, Plus, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ResultItem, ResultsLabels } from "./types";

/**
 * Static map preview with result pins. Swap for a real map (e.g. MapLibre)
 * once coordinates come from the API; the pin/popup behavior stays the same.
 */
export function ResultsMap({
  items,
  labels,
  activeSlug,
  onActivate,
}: {
  items: ResultItem[];
  labels: ResultsLabels;
  activeSlug: string | null;
  onActivate: (slug: string | null) => void;
}) {
  const active = items.find((i) => i.slug === activeSlug);

  return (
    <section
      aria-label={labels.map.label}
      className="relative h-full min-h-80 overflow-hidden rounded-2xl border border-line bg-map-land"
    >
      {/* Decorative base map */}
      <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <rect x="8" y="64" width="20" height="16" rx="3" className="fill-map-park" />
        <rect x="70" y="72" width="18" height="14" rx="3" className="fill-map-park" />
        <path d="M0 70 L100 38 L100 48 L0 80 Z" className="fill-map-water" />
        <g className="stroke-map-road" strokeWidth="1.6" fill="none">
          <path d="M24 0 V100 M56 0 V100 M82 0 V100 M0 22 H100 M0 56 H100 M0 88 H100" />
        </g>
        <g className="stroke-map-road" strokeWidth="0.7" fill="none" opacity="0.8">
          <path d="M10 0 V100 M40 0 V100 M68 0 V100 M0 8 H100 M0 38 H100 M0 72 H100" />
        </g>
      </svg>

      {items.map((item) => {
        const isActive = item.slug === activeSlug;
        return (
          <button
            key={item.slug}
            type="button"
            aria-label={item.pinLabel}
            onMouseEnter={() => onActivate(item.slug)}
            onMouseLeave={() => onActivate(null)}
            onFocus={() => onActivate(item.slug)}
            onBlur={() => onActivate(null)}
            style={{ left: `${item.pin.x}%`, top: `${item.pin.y}%` }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-full cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold shadow-md ring-2 ring-surface transition-transform",
              "after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-x-[5px] after:border-t-[6px] after:border-x-transparent after:content-['']",
              isActive
                ? "z-20 scale-115 bg-ink text-surface after:border-t-ink"
                : "z-10 bg-brand text-on-brand after:border-t-brand hover:scale-110",
            )}
          >
            {item.score}
          </button>
        );
      })}

      {active && (
        <div
          role="status"
          style={{ left: `${active.pin.x}%`, top: `${active.pin.y}%` }}
          className="pointer-events-auto absolute z-30 w-60 -translate-x-1/2 translate-y-3 rounded-xl border border-line bg-surface p-3 shadow-card"
          onMouseEnter={() => onActivate(active.slug)}
          onMouseLeave={() => onActivate(null)}
        >
          <p className="text-[11px] font-semibold tracking-wide text-brand uppercase">
            {active.careType}
          </p>
          <p className="font-display text-sm font-bold">{active.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
            <Star fill="currentColor" size={12} className="text-rating" />
            {active.rating} ({active.reviews}) · {active.location}
          </p>
          <Link href={active.href} className="mt-1.5 inline-block text-xs font-semibold">
            {labels.profile} <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}

      <div className="absolute top-3 right-3 z-30 flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
        <button type="button" aria-label={labels.map.zoomIn} className="flex size-9 cursor-pointer items-center justify-center text-ink hover:bg-surface-hover">
          <Plus size={16} />
        </button>
        <span aria-hidden="true" className="h-px bg-line" />
        <button type="button" aria-label={labels.map.zoomOut} className="flex size-9 cursor-pointer items-center justify-center text-ink hover:bg-surface-hover">
          <Minus size={16} />
        </button>
      </div>

      <p className="absolute bottom-2 left-3 z-10 rounded bg-surface/80 px-1.5 py-0.5 text-[11px] text-ink-muted">
        {labels.map.attribution}
      </p>
    </section>
  );
}

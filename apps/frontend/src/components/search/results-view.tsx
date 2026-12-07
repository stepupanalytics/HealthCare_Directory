"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button";
import { ResultCard } from "./result-card";
import { ResultsMap } from "./results-map";
import type { ResultItem, ResultsLabels } from "./types";

function toggleIn(set: Set<string>, value: string) {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

/** List + map split view. Hovering a card highlights its pin, and vice versa. */
export function ResultsView({
  items,
  labels,
  header,
  footer,
}: {
  items: ResultItem[];
  labels: ResultsLabels;
  header: ReactNode;
  footer: ReactNode;
}) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [compared, setCompared] = useState<Set<string>>(new Set());

  return (
    <>
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.8fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          {header}
          <ol className="flex flex-col gap-4">
            {items.map((item) => (
              <li key={item.slug}>
                <ResultCard
                  item={item}
                  labels={labels}
                  active={item.slug === activeSlug}
                  saved={saved.has(item.slug)}
                  compared={compared.has(item.slug)}
                  onActivate={setActiveSlug}
                  onToggleSave={(slug) => setSaved((s) => toggleIn(s, slug))}
                  onToggleCompare={(slug) => setCompared((s) => toggleIn(s, slug))}
                />
              </li>
            ))}
          </ol>
          {footer}
        </div>

        <div className="h-96 lg:sticky lg:top-44 lg:h-[calc(100dvh-12rem)]">
          <ResultsMap
            items={items}
            labels={labels}
            activeSlug={activeSlug}
            onActivate={setActiveSlug}
          />
        </div>
      </div>

      {compared.size > 0 && (
        <div className="sticky bottom-4 z-40 px-4">
          <div
            role="region"
            aria-live="polite"
            className="mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl bg-ink px-5 py-3 text-surface shadow-card"
          >
            <p className="text-sm">
              <b>{compared.size}</b> {labels.compareBar.selected}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCompared(new Set())}
                className="cursor-pointer text-sm font-medium text-surface/80 hover:text-surface"
              >
                {labels.compareBar.clear}
              </button>
              <Link
                href={`${labels.compareHref}?ids=${[...compared].join(",")}`}
                className={buttonClasses({ variant: "inverse", size: "sm" })}
              >
                {labels.compareBar.compare}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

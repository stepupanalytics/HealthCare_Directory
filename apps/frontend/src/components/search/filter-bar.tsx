"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { FilterLabels, Option } from "./types";

const chip =
  "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] font-medium transition-colors cursor-pointer";
const chipIdle = "border-line-strong bg-surface text-ink hover:border-ink-muted";
const chipActive = "border-ink bg-ink text-surface";

function SelectChip({
  label,
  anyLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  anyLabel: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const active = value !== "";
  return (
    <label className={cn(chip, "relative pr-8", active ? chipActive : chipIdle)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        <option value="">{anyLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span aria-hidden="true">
        {options.find((o) => o.value === value)?.label ?? anyLabel}
      </span>
      <ChevronDown size={14} className="pointer-events-none absolute right-3" />
    </label>
  );
}

/** UI-only filter state for now; wire to the URL / API later. */
export function FilterBar({
  labels,
  initialToggles = [],
}: {
  labels: FilterLabels;
  initialToggles?: string[];
}) {
  const [toggles, setToggles] = useState<Set<string>>(new Set(initialToggles));
  const [rating, setRating] = useState("");
  const [distance, setDistance] = useState("");

  const activeCount = toggles.size + (rating ? 1 : 0) + (distance ? 1 : 0);

  function toggle(value: string) {
    setToggles((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  function clearAll() {
    setToggles(new Set());
    setRating("");
    setDistance("");
  }

  return (
    <div role="group" aria-label={labels.label} className="-mx-6 flex items-center gap-1.5 overflow-x-auto px-6 pb-1 [scrollbar-width:none]">
      <button type="button" className={cn(chip, chipIdle)}>
        <SlidersHorizontal size={16} />
        {labels.all}
        {activeCount > 0 && (
          <span className="ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-brand text-xs font-semibold text-on-brand">
            {activeCount}
          </span>
        )}
      </button>

      <span aria-hidden="true" className="mx-0.5 h-6 w-px shrink-0 bg-line-strong" />

      {labels.toggles.map((t) => {
        const active = toggles.has(t.value);
        return (
          <button
            key={t.value}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(t.value)}
            className={cn(chip, active ? chipActive : chipIdle)}
          >
            {t.label}
            {active && <X size={14} />}
          </button>
        );
      })}

      <SelectChip
        label={labels.ratingAny}
        anyLabel={labels.ratingAny}
        options={labels.ratings}
        value={rating}
        onChange={setRating}
      />
      <SelectChip
        label={labels.distanceAny}
        anyLabel={labels.distanceAny}
        options={labels.distances}
        value={distance}
        onChange={setDistance}
      />

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="ml-1 shrink-0 cursor-pointer text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {labels.clear}
        </button>
      )}
    </div>
  );
}

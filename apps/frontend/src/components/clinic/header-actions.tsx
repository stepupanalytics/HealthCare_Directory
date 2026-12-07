"use client";

import { Check, Heart, Plus } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const base =
  "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border px-4 text-sm font-semibold transition-colors";
const idle = "border-line-strong bg-surface text-ink hover:bg-surface-hover";
const on = "border-brand bg-brand-soft text-brand-tint-ink";

export function HeaderActions({
  labels,
}: {
  labels: { save: string; saved: string; compare: string; comparing: string };
}) {
  const [saved, setSaved] = useState(false);
  const [compared, setCompared] = useState(false);

  return (
    <div className="flex gap-2">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => setSaved((v) => !v)}
        className={cn(base, saved ? on : idle)}
      >
        <Heart size={16} fill={saved ? "currentColor" : "none"} />
        {saved ? labels.saved : labels.save}
      </button>
      <button
        type="button"
        aria-pressed={compared}
        onClick={() => setCompared((v) => !v)}
        className={cn(base, compared ? on : idle)}
      >
        {compared ? <Check size={16} /> : <Plus size={16} />}
        {compared ? labels.comparing : labels.compare}
      </button>
    </div>
  );
}

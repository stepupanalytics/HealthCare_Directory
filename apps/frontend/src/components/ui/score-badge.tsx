import { cn } from "@/lib/cn";

export function ScoreBadge({
  score,
  label,
  muted = false,
  className,
}: {
  score: string;
  /** Accessible label, e.g. "Portal score 9.4". */
  label?: string;
  muted?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-12 min-w-12 items-center justify-center rounded-xl font-display text-lg font-bold text-on-brand",
        muted ? "bg-score-muted" : "bg-brand",
        className,
      )}
      aria-label={label}
    >
      {score}
    </span>
  );
}

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Labels = { label: string; prev: string; next: string; page: (n: number) => string };

const item =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-sm font-semibold no-underline transition-colors";

export function Pagination({
  current,
  total,
  hrefFor,
  labels,
}: {
  current: number;
  total: number;
  hrefFor: (page: number) => string;
  labels: Labels;
}) {
  const pages = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <nav aria-label={labels.label} className="flex items-center justify-center gap-1.5 pt-2">
      {current > 1 ? (
        <Link href={hrefFor(current - 1)} className={cn(item, "border-line-strong text-ink hover:bg-surface-hover hover:text-ink")}>
          <ArrowLeft size={16} />
          {labels.prev}
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(item, "border-line text-ink-muted/60")}>
          <ArrowLeft size={16} />
          {labels.prev}
        </span>
      )}

      <ol className="flex items-center gap-1.5">
        {pages.map((page) => (
          <li key={page}>
            <Link
              href={hrefFor(page)}
              aria-label={labels.page(page)}
              aria-current={page === current ? "page" : undefined}
              className={cn(
                item,
                page === current
                  ? "border-brand bg-brand text-on-brand hover:text-on-brand"
                  : "border-transparent text-ink hover:border-line-strong hover:text-ink",
              )}
            >
              {page}
            </Link>
          </li>
        ))}
      </ol>

      {current < total ? (
        <Link href={hrefFor(current + 1)} className={cn(item, "border-line-strong text-ink hover:bg-surface-hover hover:text-ink")}>
          {labels.next}
          <ArrowRight size={16} />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(item, "border-line text-ink-muted/60")}>
          {labels.next}
          <ArrowRight size={16} />
        </span>
      )}
    </nav>
  );
}

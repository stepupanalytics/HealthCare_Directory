import Link from "next/link";
import { Star } from "lucide-react";

export type NearbyItem = {
  slug: string;
  name: string;
  href: string;
  careType: string;
  score: string;
  scoreLabel: string;
  meta: string;
};

export function NearbyClinics({ title, items }: { title: string; items: NearbyItem[] }) {
  return (
    <section aria-labelledby="nearby-title" className="flex flex-col gap-4">
      <h2 id="nearby-title" className="text-2xl">
        {title}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.slug}>
            <Link
              href={item.href}
              className="flex h-full items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-ink no-underline transition-colors hover:border-brand hover:text-ink"
            >
              <span
                aria-label={item.scoreLabel}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand font-display font-bold text-on-brand"
              >
                {item.score}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-[11px] font-semibold tracking-wide text-brand uppercase">
                  {item.careType}
                </span>
                <span className="truncate font-display font-bold">{item.name}</span>
                <span className="flex items-center gap-1 text-xs text-ink-muted">
                  <Star size={12} fill="currentColor" className="text-rating" />
                  {item.meta}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

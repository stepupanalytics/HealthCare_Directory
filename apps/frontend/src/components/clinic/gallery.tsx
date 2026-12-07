import { Images } from "lucide-react";
import type { ClinicTint } from "@/data/home";
import { cn } from "@/lib/cn";

const tintClass: Record<ClinicTint, string> = {
  green: "bg-tint-green",
  blue: "bg-tint-blue",
  sand: "bg-tint-sand",
};

export function Gallery({
  tints,
  label,
  coverLabel,
  moreLabel,
}: {
  tints: ClinicTint[];
  label: string;
  coverLabel: string;
  moreLabel: string;
}) {
  const [cover, ...rest] = tints;
  const thumbs = rest.slice(0, 4);

  return (
    <section
      aria-label={label}
      className="grid h-64 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl sm:h-80 lg:h-[22rem]"
    >
      <div className={cn("relative col-span-4 row-span-2 flex items-end p-3 sm:col-span-2", tintClass[cover])}>
        <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-medium text-ink-soft">
          {coverLabel}
        </span>
      </div>
      {thumbs.map((tint, i) => (
        <div key={i} className={cn("relative hidden sm:block", tintClass[tint])}>
          {i === thumbs.length - 1 && (
            <button
              type="button"
              className="absolute inset-0 m-auto inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-full bg-surface/95 px-3.5 text-[13px] font-semibold text-ink shadow-sm hover:bg-surface"
            >
              <Images size={16} />
              {moreLabel}
            </button>
          )}
        </div>
      ))}
    </section>
  );
}

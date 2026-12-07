import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Panel({
  title,
  id,
  aside,
  tone = "default",
  className,
  children,
}: {
  title?: string;
  id?: string;
  aside?: ReactNode;
  tone?: "default" | "tinted";
  className?: string;
  children: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "rounded-2xl border p-6",
        tone === "tinted" ? "border-brand-tint bg-surface-hero" : "border-line bg-surface",
        className,
      )}
    >
      {(title || aside) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 id={headingId} className="text-xl">
              {title}
            </h2>
          )}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

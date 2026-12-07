"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeNames, locales, localizePath, splitLocale, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/**
 * Links to the current page in each language: /search ↔ /nl/search.
 * Works whether the pathname arrives prefixed (/en/…, during prerender) or not.
 */
export function LanguageSwitch({ current, label }: { current: Locale; label: string }) {
  const { path } = splitLocale(usePathname());

  return (
    <div
      role="group"
      aria-label={label}
      className="flex overflow-hidden rounded-lg border border-line-strong text-[13px] font-semibold"
    >
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={localizePath(path, locale)}
            hrefLang={locale}
            lang={locale}
            aria-label={localeNames[locale]}
            aria-current={active ? "true" : undefined}
            className={cn(
              "px-2.5 py-1.5 uppercase no-underline",
              active
                ? "pointer-events-none bg-ink text-surface"
                : "text-ink-muted hover:text-brand",
            )}
          >
            {locale}
          </Link>
        );
      })}
    </div>
  );
}

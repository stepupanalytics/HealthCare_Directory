import Link from "next/link";
import { Heart, HeartPulse } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { LanguageSwitch } from "./language-switch";

const navLink = "text-[15px] font-medium text-ink-soft no-underline hover:text-brand";

export function Logo({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 text-ink no-underline hover:text-ink"
    >
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand text-on-brand">
        <HeartPulse size={22} />
      </span>
      <span className="font-display text-xl font-extrabold tracking-[-0.02em]">
        {siteConfig.name}
      </span>
    </Link>
  );
}

export async function SiteHeader() {
  const { locale, t, routes } = await getI18n();

  const navItems = [
    { href: routes.search, label: t.nav.findCare },
    { href: routes.emergency, label: t.nav.emergency },
    { href: routes.howWeRank, label: t.nav.howWeRank },
    { href: routes.forClinics, label: t.nav.forClinics },
  ];

  return (
    <header className="border-b border-line bg-surface">
      <div className="container-page flex flex-wrap items-center justify-between gap-4 py-3.5">
        <Logo href={routes.home} />

        <nav aria-label={t.nav.mainLabel} className="flex flex-wrap items-center gap-x-7 gap-y-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={navLink}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link href={routes.saved} className={cn(navLink, "flex items-center gap-1.5")}>
            <Heart size={18} />
            {t.nav.saved}
          </Link>
          <LanguageSwitch current={locale} label={t.nav.language} />
        </div>
      </div>
    </header>
  );
}

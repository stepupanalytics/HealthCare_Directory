import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";

export async function SiteFooter() {
  const { t, routes } = await getI18n();
  const f = t.footer;

  const columns = [
    {
      title: f.clients,
      links: [
        { href: routes.search, label: f.findCare },
        { href: routes.emergency, label: f.emergency },
        { href: routes.compare, label: f.compare },
      ],
    },
    {
      title: f.practices,
      links: [
        { href: routes.forClinics, label: f.claim },
        { href: routes.clinicLogin, label: f.login },
      ],
    },
    {
      title: f.about,
      links: [
        { href: routes.privacy, label: f.privacy },
        { href: routes.terms, label: f.terms },
        { href: routes.contact, label: f.contact },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-line bg-surface py-10">
      <div className="container-page flex flex-wrap justify-between gap-8 text-sm">
        <div className="flex max-w-80 flex-col gap-2">
          <p className="font-display text-[17px] font-bold">{siteConfig.name}</p>
          <p className="leading-normal text-ink-muted">{f.tagline}</p>
        </div>

        <div className="flex flex-wrap gap-12">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-2">
              <p className="font-bold">{col.title}</p>
              {col.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-medium text-ink-soft no-underline hover:text-brand"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}

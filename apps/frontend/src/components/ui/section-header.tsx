import Link from "next/link";

export function SectionHeader({
  title,
  id,
  link,
}: {
  title: string;
  id?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 id={id} className="text-[30px]">
        {title}
      </h2>
      {link && (
        <Link href={link.href} className="font-semibold no-underline">
          {link.label} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

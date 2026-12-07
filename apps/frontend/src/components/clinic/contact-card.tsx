import { Phone } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";

export function ContactCard({
  telHref,
  callLabel,
  bookingUrl,
  bookLabel,
  website,
  websiteLabel,
  newTabLabel,
}: {
  telHref: string;
  callLabel: string;
  bookingUrl: string | null;
  bookLabel: string;
  website: string;
  websiteLabel: string;
  newTabLabel: string;
}) {
  const full = "w-full";
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <a href={telHref} className={buttonClasses({ size: "lg" }, full)}>
        <Phone size={18} />
        {callLabel}
      </a>
      {bookingUrl && (
        <ExternalLink
          href={bookingUrl}
          newTabLabel={newTabLabel}
          className={buttonClasses({ variant: "outline" }, full)}
        >
          {bookLabel}
        </ExternalLink>
      )}
      <ExternalLink
        href={website}
        newTabLabel={newTabLabel}
        className={buttonClasses({ variant: "outline" }, full)}
      >
        {websiteLabel}
      </ExternalLink>
    </div>
  );
}

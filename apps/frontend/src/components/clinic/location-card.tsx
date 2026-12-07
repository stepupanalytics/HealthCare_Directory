import { MapPin, Navigation } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";

export function LocationCard({
  title,
  address,
  directionsLabel,
  directionsHref,
  newTabLabel,
}: {
  title: string;
  address: string;
  directionsLabel: string;
  directionsHref: string;
  newTabLabel: string;
}) {
  return (
    <section aria-labelledby="location-title" className="overflow-hidden rounded-2xl border border-line bg-surface">
      <h2 id="location-title" className="sr-only">
        {title}
      </h2>
      <div aria-hidden="true" className="relative h-56 bg-map-land">
        <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path d="M0 78 L100 52 L100 62 L0 88 Z" className="fill-map-water" />
          <rect x="70" y="10" width="16" height="22" rx="3" className="fill-map-park" />
          <g className="stroke-map-road" strokeWidth="2" fill="none">
            <path d="M45 0 V100 M0 46 H100" />
          </g>
          <g className="stroke-map-road" strokeWidth="0.8" fill="none">
            <path d="M18 0 V100 M78 0 V100 M0 18 H100" />
          </g>
        </svg>
        <MapPin
          size={40}
          strokeWidth={1.75}
          className="absolute top-[46%] left-[45%] -translate-x-1/2 -translate-y-full fill-brand text-surface drop-shadow-md"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-[15px]">{address}</p>
        <ExternalLink
          href={directionsHref}
          newTabLabel={newTabLabel}
          className={buttonClasses({ variant: "outline", size: "sm" })}
        >
          <Navigation size={16} />
          {directionsLabel}
        </ExternalLink>
      </div>
    </section>
  );
}

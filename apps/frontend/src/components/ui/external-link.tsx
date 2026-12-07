import type { ComponentProps } from "react";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";

/** Opens in a new tab and says so to screen readers. */
export function ExternalLink({
  newTabLabel,
  children,
  ...props
}: ComponentProps<"a"> & { newTabLabel: string }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <ExternalLinkIcon size={14} aria-hidden="true" />
      <span className="sr-only"> {newTabLabel}</span>
    </a>
  );
}

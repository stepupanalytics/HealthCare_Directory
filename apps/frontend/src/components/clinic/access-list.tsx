import { Check, CircleQuestionMark, X } from "lucide-react";
import type { AccessStatus } from "@/data/clinic";
import { cn } from "@/lib/cn";

const icon = {
  yes: { Icon: Check, className: "text-success-ink" },
  no: { Icon: X, className: "text-danger" },
  unknown: { Icon: CircleQuestionMark, className: "text-ink-muted" },
} satisfies Record<AccessStatus, unknown>;

export function AccessList({
  items,
}: {
  items: { label: string; status: AccessStatus; statusLabel: string }[];
}) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map(({ label, status, statusLabel }) => {
        const { Icon, className } = icon[status];
        return (
          <li key={label} className={cn("flex items-center gap-2.5 text-[15px]", status === "unknown" && "text-ink-muted")}>
            <Icon size={18} className={cn("shrink-0", className)} />
            <span>
              {label}
              <span className="sr-only">: {statusLabel}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

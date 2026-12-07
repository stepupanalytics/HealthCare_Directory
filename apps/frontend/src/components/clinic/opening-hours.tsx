"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

const noop = () => () => {};
/** Monday = 0 … Sunday = 6. */
const getToday = () => (new Date().getDay() + 6) % 7;
const getServerToday = () => -1;

export function OpeningHours({
  rows,
  todayLabel,
}: {
  rows: { day: string; hours: string; closed: boolean }[];
  todayLabel: string;
}) {
  // Highlight today only in the browser, so the static HTML stays cacheable.
  const today = useSyncExternalStore(noop, getToday, getServerToday);

  return (
    <table className="w-full text-[15px]">
      <tbody>
        {rows.map((row, i) => {
          const isToday = i === today;
          return (
            <tr
              key={row.day}
              aria-current={isToday ? "date" : undefined}
              className={cn(isToday && "bg-brand-soft font-semibold")}
            >
              <th scope="row" className={cn("rounded-l-lg px-3 py-2 text-left", isToday ? "font-semibold" : "font-normal")}>
                {row.day}
                {isToday && <span className="font-normal text-ink-muted"> ({todayLabel})</span>}
              </th>
              <td
                className={cn(
                  "rounded-r-lg px-3 py-2 text-right tabular-nums",
                  row.closed && "text-ink-muted",
                )}
              >
                {row.hours}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

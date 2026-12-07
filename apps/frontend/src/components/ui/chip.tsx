import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "outline" | "brand" | "success" | "overlay";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-chip text-ink-soft",
  outline: "border border-line bg-surface text-ink-soft hover:text-brand",
  brand: "bg-brand-tint text-brand-tint-ink",
  success: "bg-success-bg text-success-ink",
  overlay: "bg-surface/90 text-ink-soft",
};

const base =
  "inline-flex items-center gap-1.5 rounded-full px-3 py-[5px] text-[13px] font-medium no-underline";

export function Chip({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return <span className={cn(base, tones[tone], className)}>{children}</span>;
}

export function ChipLink({
  tone = "outline",
  className,
  ...props
}: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={cn(base, tones[tone], className)} {...props} />;
}

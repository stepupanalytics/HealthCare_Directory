import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "inverse";
type Size = "sm" | "md" | "lg" | "icon";
type Shape = "rounded" | "pill";

export type ButtonStyle = { variant?: Variant; size?: Size; shape?: Shape };

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap border font-semibold no-underline transition-colors cursor-pointer";

const variants: Record<Variant, string> = {
  primary:
    "border-transparent bg-brand text-on-brand hover:bg-brand-hover hover:text-on-brand",
  outline:
    "border-line-strong bg-surface text-ink hover:bg-surface-hover hover:text-ink",
  inverse:
    "border-transparent bg-surface text-brand-deep hover:bg-surface-hover hover:text-brand-deep",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-11 px-5 text-[15px]",
  lg: "min-h-12 px-6 text-[15px]",
  icon: "size-10",
};

const shapes: Record<Shape, string> = {
  rounded: "rounded-[10px]",
  pill: "rounded-full",
};

/**
 * Button styles. `className` is for layout only (margins, self-alignment…):
 * don't pass utilities that conflict with variant/size/shape, use the options.
 */
export function buttonClasses(
  { variant = "primary", size = "md", shape = "rounded" }: ButtonStyle = {},
  className?: string,
) {
  return cn(base, variants[variant], sizes[size], shapes[shape], className);
}

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyle;

export function ButtonLink({ variant, size, shape, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, shape }, className)} {...props} />;
}

type ButtonProps = ComponentProps<"button"> & ButtonStyle;

export function Button({
  variant,
  size,
  shape,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, shape }, className)} {...props} />
  );
}

import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function RatingStars({
  rating,
  label,
  size = 16,
}: {
  rating: number;
  label: string;
  size?: number;
}) {
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill="currentColor"
          className={cn(i <= Math.round(rating) ? "text-rating" : "text-line-strong")}
        />
      ))}
    </span>
  );
}

import { IoStar, IoStarHalf, IoStarOutline } from "react-icons/io5";
import { cn } from "@/src/lib/utils";

interface RatingStarsProps {
  rating: number;
  max?: number;
  size?: number;
  className?: string;
  interactive?: boolean;
  onRate?: (rating: number) => void;
}

export function RatingStars({
  rating,
  max = 5,
  size = 14,
  className,
  interactive = false,
  onRate,
}: RatingStarsProps) {
  return (
    <span className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: max }).map((_, i) => {
        const value = i + 1;
        const filled = i < Math.floor(rating);
        const partial = !filled && i < rating;
        const Icon = filled ? IoStar : partial ? IoStarHalf : IoStarOutline;
        const star = (
          <Icon size={size} className={filled || partial ? "text-[#C9A04A]" : "text-gray-300"} />
        );

        if (!interactive) {
          return <span key={i}>{star}</span>;
        }

        return (
          <button
            key={i}
            type="button"
            onClick={() => onRate?.(value)}
            aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
            className="cursor-pointer transition-transform hover:scale-110"
          >
            {star}
          </button>
        );
      })}
    </span>
  );
}

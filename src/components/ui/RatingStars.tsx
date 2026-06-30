import { IoStar } from "react-icons/io5";
import { cn } from "@/src/lib/utils";

interface RatingStarsProps {
  rating: number;
  max?: number;
  size?: number;
  className?: string;
}

export function RatingStars({
  rating,
  max = 5,
  size = 14,
  className,
}: RatingStarsProps) {
  return (
    <span className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const partial = !filled && i < rating;
        return (
          <IoStar
            key={i}
            size={size}
            className={cn(
              filled || partial ? "text-[#C9A04A]" : "text-gray-300"
            )}
            fill={filled ? "currentColor" : partial ? "url(#half)" : "none"}
          />
        );
      })}
    </span>
  );
}
import { cn } from "@/src/lib/utils";  

interface AmenityBadgeProps {
  label: string;
  className?: string;
}

export function AmenityBadge({ label, className }: AmenityBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center border border-black rounded-full  bg-white px-3.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm",
        className
      )}
    >
      {label}
    </span>
  );
}
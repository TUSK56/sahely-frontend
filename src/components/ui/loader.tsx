interface LoaderProps {
  size?: "sm" | "md" | "lg";
  variant?: "gold" | "white";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoaderProps["size"]>, string> = {
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-10 h-10 border-[3px]",
};

const VARIANT_CLASSES: Record<NonNullable<LoaderProps["variant"]>, string> = {
  gold: "border-[#C5A572]/30 border-t-[#C5A572]",
  white: "border-white/30 border-t-white",
};

export default function Loader({ size = "md", variant = "gold", className = "" }: LoaderProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} rounded-full animate-spin ${className}`}
    />
  );
}

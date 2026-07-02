import { ButtonHTMLAttributes, ReactNode } from "react";
import Loader from "@/src/components/ui/loader";

type ButtonVariant = "primary" | "secondary" | "dark" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-[#C5A572] text-[#1B2A41] hover:bg-[#B8935A]",
  secondary: "bg-white text-[#1A1A1A] border border-[#EDEBE6] hover:border-[#1B2A41]",
  dark: "bg-[#1B2A41] text-white hover:bg-[#243652]",
  ghost: "bg-transparent text-[#5E6470] hover:text-[#1A1A1A]",
};

const LOADER_VARIANT: Record<ButtonVariant, "gold" | "white"> = {
  primary: "white",
  secondary: "gold",
  dark: "white",
  ghost: "gold",
};

export default function Button({
  variant = "primary",
  isLoading = false,
  icon,
  disabled,
  children,
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold text-sm px-5 py-3 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {isLoading ? <Loader size="sm" variant={LOADER_VARIANT[variant]} /> : icon}
      {children}
    </button>
  );
}

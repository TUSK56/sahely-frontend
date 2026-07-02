import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  PlusCircle,
  type LucideIcon,
} from "lucide-react";
import type { TransactionType } from "@/src/types/wallet";

export const TRANSACTION_ICON: Record<TransactionType, LucideIcon> = {
  booking: CreditCard,
  credit: PlusCircle,
  fine: AlertTriangle,
  refund: CheckCircle2,
};

export const TRANSACTION_ICON_BG: Record<TransactionType, string> = {
  booking: "bg-red-50 text-red-500",
  credit: "bg-green-50 text-green-600",
  fine: "bg-[#FCEFD8] text-[#C5A572]",
  refund: "bg-green-50 text-green-600",
};

import { Star, Percent, Clock, CreditCard, type LucideIcon } from "lucide-react";
import type { BrokerWalletHistoryTransaction } from "@/src/types/broker";

export function getHistoryTransactionIcon(
  transaction: BrokerWalletHistoryTransaction
): { Icon: LucideIcon; bg: string } {
  if (transaction.type === "bonus") {
    return { Icon: Star, bg: "bg-[#FEF5E7] text-[#785A00]" };
  }

  if (transaction.type === "commission") {
    return transaction.status === "pending"
      ? { Icon: Clock, bg: "bg-[#FEF5E7] text-[#785A00]" }
      : { Icon: Percent, bg: "text-[#2E7D32] bg-[#E8F5E9]" };
  }

  return { Icon: CreditCard, bg: "bg-[#FBE9E7] text-[#BA1A1A]" };
}

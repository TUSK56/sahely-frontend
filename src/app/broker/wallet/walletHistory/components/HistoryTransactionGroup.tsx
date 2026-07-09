import HistoryTransactionRow from "./HistoryTransactionRow";
import type { WalletTransactionGroup } from "@/src/lib/wallet";
import type { BrokerWalletHistoryTransaction } from "@/src/types/broker";

export default function HistoryTransactionGroup({
  group,
}: {
  group: WalletTransactionGroup<BrokerWalletHistoryTransaction>;
}) {
  return (
    <section>
      <h2 className="text-[#9CA3AF] text-[11px] font-bold uppercase tracking-[0.15em] mb-2 px-1">
        {group.label}
      </h2>
      <div className="flex flex-col gap-3">
        {group.transactions.map((transaction) => (
          <HistoryTransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </section>
  );
}

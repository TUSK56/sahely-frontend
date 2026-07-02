import HistoryTransactionRow from "./HistoryTransactionRow";
import type { WalletTransactionGroup } from "@/src/lib/wallet";

export default function HistoryTransactionGroup({ group }: { group: WalletTransactionGroup }) {
  return (
    <section>
      <h2 className="text-[#9CA3AF] text-[11px] font-bold uppercase tracking-[0.15em] mb-2 px-1">
        {group.label}
      </h2>
      <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5">
        {group.transactions.map((transaction) => (
          <HistoryTransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </section>
  );
}

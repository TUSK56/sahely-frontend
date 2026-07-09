export default function HistoryEmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm flex flex-col items-center justify-center py-16 px-6 text-center">
      <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">No activity found</h3>
      <p className="text-[#5E6470] text-sm max-w-xs leading-relaxed">
        There&apos;s no commission or payment activity in this category yet.
      </p>
    </div>
  );
}

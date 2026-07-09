export function BrokerWalletSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5">
      <div className="h-14 bg-gray-200/70 rounded-2xl" />
      <div className="h-[220px] bg-gray-200/70 rounded-2xl" />
      <div className="h-9 w-56 bg-gray-200/70 rounded-full" />
      <div className="grid grid-cols-3 gap-4">
        <div className="h-24 bg-gray-200/70 rounded-2xl" />
        <div className="h-24 bg-gray-200/70 rounded-2xl" />
        <div className="h-24 bg-gray-200/70 rounded-2xl" />
      </div>
      <div className="h-[72px] bg-gray-200/70 rounded-2xl" />
      <div className="h-64 bg-gray-200/70 rounded-2xl" />
    </div>
  );
}

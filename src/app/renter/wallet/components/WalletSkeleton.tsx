export default function WalletSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5">
      <div className="h-[172px] bg-gray-200/70 rounded-2xl" />
      <div className="h-[52px] bg-gray-200/70 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-24 bg-gray-200/70 rounded-2xl" />
        <div className="h-24 bg-gray-200/70 rounded-2xl" />
      </div>
      <div className="h-72 bg-gray-200/70 rounded-2xl" />
    </div>
  );
}

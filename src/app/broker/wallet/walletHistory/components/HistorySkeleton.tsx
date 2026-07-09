export default function HistorySkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="h-3 w-20 bg-gray-200/70 rounded" />
        <div className="h-16 bg-gray-200/70 rounded-2xl" />
        <div className="h-16 bg-gray-200/70 rounded-2xl" />
        <div className="h-16 bg-gray-200/70 rounded-2xl" />
      </div>
      <div className="flex flex-col gap-3">
        <div className="h-3 w-20 bg-gray-200/70 rounded" />
        <div className="h-16 bg-gray-200/70 rounded-2xl" />
      </div>
    </div>
  );
}

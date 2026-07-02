export default function HistorySkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="h-3 w-20 bg-gray-200/70 rounded" />
        <div className="h-40 bg-gray-200/70 rounded-2xl" />
      </div>
      <div className="flex flex-col gap-2">
        <div className="h-3 w-20 bg-gray-200/70 rounded" />
        <div className="h-28 bg-gray-200/70 rounded-2xl" />
      </div>
    </div>
  );
}

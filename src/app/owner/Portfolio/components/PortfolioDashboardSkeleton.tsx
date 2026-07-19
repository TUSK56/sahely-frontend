export function PortfolioDashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5 animate-pulse">
      <div className="h-96 bg-gray-200/70 rounded-2xl" />
      <div className="h-80 bg-gray-200/70 rounded-2xl" />
      <div className="h-64 bg-gray-200/70 rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-28 bg-gray-200/70 rounded-2xl" />
        <div className="h-28 bg-gray-200/70 rounded-2xl" />
        <div className="h-28 bg-gray-200/70 rounded-2xl" />
      </div>
    </div>
  );
}

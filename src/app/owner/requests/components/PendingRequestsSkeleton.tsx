export function PendingRequestsSkeleton() {
  return (
    <div className="flex flex-col gap-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-32 bg-gray-200/60 rounded-2xl w-full" />
      ))}
    </div>
  );
}

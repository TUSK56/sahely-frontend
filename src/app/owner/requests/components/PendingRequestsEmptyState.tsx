interface PendingRequestsEmptyStateProps {
  message?: string;
}

export function PendingRequestsEmptyState({
  message = "No pending requests right now.",
}: PendingRequestsEmptyStateProps) {
  return (
    <div className="text-center py-12 bg-white/50 rounded-2xl border border-dashed border-gray-200">
      <p className="text-[#5E6470] text-sm font-medium">{message}</p>
    </div>
  );
}

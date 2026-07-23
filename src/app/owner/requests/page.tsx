"use client";

import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { usePendingOwnerRequests } from "@/src/features/hooks/usePendingOwnerRequests";
import { RequestsHeader } from "./components/RequestsHeader";
import { PendingRequestCard } from "./components/PendingRequestCard";
import { PendingRequestsSkeleton } from "./components/PendingRequestsSkeleton";
import { PendingRequestsEmptyState } from "./components/PendingRequestsEmptyState";

export default function PendingRequestsPage() {
  const { requests, isLoading, error, refetch, approve, reject, actionError } = usePendingOwnerRequests();
  const isEmpty = !isLoading && !error && requests.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestsHeader activeTabLabel="Pending" />

          {isLoading ? (
            <PendingRequestsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <PendingRequestsEmptyState />
          ) : (
            <div className="flex flex-col gap-5">
              {requests.map((request) => (
                <PendingRequestCard
                  key={request.id}
                  request={request}
                  onApprove={approve}
                  onDecline={reject}
                  errorMessage={actionError?.id === request.id ? actionError.message : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

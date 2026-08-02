"use client";

import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useDeclinedOwnerRequests } from "@/src/features/hooks/useDeclinedOwnerRequests";
import { RequestsHeader } from "../components/RequestsHeader";
import { DeclinedRequestCard } from "../components/DeclinedRequestCard";
import { PendingRequestsSkeleton } from "../components/PendingRequestsSkeleton";
import { PendingRequestsEmptyState } from "../components/PendingRequestsEmptyState";

export default function DeclinedRequestsPage() {
  const { requests, isLoading, error, refetch } = useDeclinedOwnerRequests();
  const isEmpty = !isLoading && !error && requests.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestsHeader activeTabLabel="Declined" />

          {isLoading ? (
            <PendingRequestsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <PendingRequestsEmptyState message="No declined requests right now." />
          ) : (
            <div className="flex flex-col gap-5">
              {requests.map((request) => (
                <DeclinedRequestCard key={request.id} request={request} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

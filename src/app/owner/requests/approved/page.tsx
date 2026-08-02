"use client";

import Navbar from "@/src/components/shared/Navbar";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useApprovedOwnerRequests } from "@/src/features/hooks/useApprovedOwnerRequests";
import { RequestsHeader } from "../components/RequestsHeader";
import { ApprovedRequestCard } from "../components/ApprovedRequestCard";
import { PendingRequestsSkeleton } from "../components/PendingRequestsSkeleton";
import { PendingRequestsEmptyState } from "../components/PendingRequestsEmptyState";

export default function ApprovedRequestsPage() {
  const { requests, isLoading, error, refetch } = useApprovedOwnerRequests();
  const isEmpty = !isLoading && !error && requests.length === 0;

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestsHeader activeTabLabel="Approved" />

          {isLoading ? (
            <PendingRequestsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : isEmpty ? (
            <PendingRequestsEmptyState message="No approved requests right now." />
          ) : (
            <div className="flex flex-col gap-5">
              {requests.map((request) => (
                <ApprovedRequestCard key={request.id} request={request} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

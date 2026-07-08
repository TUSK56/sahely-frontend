import Navbar from "@/src/components/shared/Navbar";
import { RequestsHeader } from "./components/RequestsHeader";
import { PendingRequestCard } from "./components/PendingRequestCard";
import { MOCK_PENDING_REQUESTS } from "./data/pendingRequests";

export default function PendingRequestsPage() {
  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestsHeader activeTabLabel="Pending" />

          <div className="flex flex-col gap-5">
            {MOCK_PENDING_REQUESTS.map((request) => (
              <PendingRequestCard key={request.id} request={request} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

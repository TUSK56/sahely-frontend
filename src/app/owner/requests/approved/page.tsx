import Navbar from "@/src/components/shared/Navbar";
import { RequestsHeader } from "../components/RequestsHeader";
import { ApprovedRequestCard } from "../components/ApprovedRequestCard";
import { MOCK_APPROVED_REQUESTS } from "../data/approvedRequests";

export default function ApprovedRequestsPage() {
  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestsHeader activeTabLabel="Approved" />

          <div className="flex flex-col gap-5">
            {MOCK_APPROVED_REQUESTS.map((request) => (
              <ApprovedRequestCard key={request.id} request={request} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

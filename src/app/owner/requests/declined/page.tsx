import Navbar from "@/src/components/shared/Navbar";
import { RequestsHeader } from "../components/RequestsHeader";
import { DeclinedRequestCard } from "../components/DeclinedRequestCard";
import { MOCK_DECLINED_REQUESTS } from "../data/declinedRequests";

export default function DeclinedRequestsPage() {
  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestsHeader activeTabLabel="Declined" />

          <div className="flex flex-col gap-5">
            {MOCK_DECLINED_REQUESTS.map((request) => (
              <DeclinedRequestCard key={request.id} request={request} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

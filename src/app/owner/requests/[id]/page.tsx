"use client";

import { useParams } from "next/navigation";

import Navbar from "@/src/components/shared/Navbar";
import { formatCurrency } from "@/src/lib/utils";
import { MOCK_REQUEST_DETAILS } from "../data/requestDetails";
import { RequestDetailHeader } from "../components/RequestDetailHeader";
import { RequestDetailProfile } from "../components/RequestDetailProfile";
import { RequestDetailInfo } from "../components/RequestDetailInfo";
import { RequestGuestNote } from "../components/RequestGuestNote";
import { RequestHostReview } from "../components/RequestHostReview";
import { RequestDetailActions } from "../components/RequestDetailActions";

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const request = MOCK_REQUEST_DETAILS.find((r) => r.id === id);

  if (!request) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex flex-1 items-center justify-center text-sm text-[#5E6470]">
            Request not found.
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
          <RequestDetailHeader />

          <RequestDetailProfile
            name={request.guestName}
            avatarUrl={request.guestAvatar}
            rating={request.rating}
            staysCount={request.staysCount}
            reviewCount={request.reviewCount}
            idVerified={request.idVerified}
          />

          <RequestDetailInfo
            rows={[
              { label: "Property", value: request.propertyName },
              { label: "Dates", value: request.dateRange },
              { label: "Guests", value: request.guestsBreakdown },
              { label: "Children ages", value: request.childrenAges },
              { label: "Order no.", value: request.orderNo },
              {
                label: "Payout",
                value: formatCurrency(request.payout),
                bold: true,
              },
            ]}
          />

          <RequestGuestNote note={request.guestNote} />

          <RequestHostReview
            guestFirstName={request.guestName.split(" ")[0]}
            review={request.hostReview}
          />
        </div>

        <RequestDetailActions />
      </main>
    </div>
  );
}

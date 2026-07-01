"use client";

import { useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import { MOCK_PROPERTIES } from "@/src/constant/property";
import { FiAlertTriangle } from "react-icons/fi";
import { CiLock } from "react-icons/ci";
import { ArrivalChecklist, INITIAL_CHECKLIST, type ChecklistItem } from "./ArrivalChecklist";
import { PropertyMap } from "../../property/components/PropertyMap";
import { BookingGallery } from "./BookingGallery";
import { PropertyDetailsGrid } from "./PropertyDetailsGrid";
import { RateYourStay } from "./RateYourStay";
import { AskAIBox } from "./AskAIBox";
import { BookingHeaderTabs } from "./BookingHeaderTabs";
import { useRouter } from "next/navigation";
export interface StayDetails {
  propertyId: string;
  bedrooms: number;
  bathrooms: number;
  guestCount: number;
}

interface BookingStayViewProps {
  stay: StayDetails;
  activeTabLabel: "Active" | "Past";
  notFoundMessage: string;
}

export function BookingStayView({ stay, activeTabLabel, notFoundMessage }: BookingStayViewProps) {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [sosSent, setSosSent] = useState(false);
const router = useRouter();
  const property = MOCK_PROPERTIES.find((p) => p.id === stay.propertyId);

  const toggleChecklist = (id: number) =>
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );

  if (!property) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center text-[#5E6470] text-sm">
          {notFoundMessage}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel={activeTabLabel} />

        <div className="flex flex-col gap-6 w-full">
          {/* Main column */}
          <div className="flex flex-col gap-5">
            <BookingGallery
              title={property.title}
              location={`${property.location.city}, ${property.location.country}`}
              images={property.images}
            />

            {/* Action buttons */}
            <div className="flex justify-center items-center gap-12">
              <button className="flex  items-center justify-center gap-2 rounded-xl border border-[#E4DCC9] 
              bg-[#C5A572] px-6 py-2.5 text-sm font-semibold text-[#1A1A1A]
               transition-colors hover:bg-[#EDE4D3] cursor-pointer"  onClick={() => router.push(`/renter/booking/codeLocked`)}>
                <CiLock className="w-4 h-4" />
                Door Pascode
              </button>
              <button
                onClick={() => setSosSent(true)}
                className="flex  items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#C11F1F] cursor-pointer"
              >
                <FiAlertTriangle className="w-4 h-4" />
                SOS
              </button>
            </div>
            {sosSent && (
              <p className="text-xs font-medium text-[#DC2626]">
                Emergency alert sent — our support team has been notified.
              </p>
            )}

            <PropertyDetailsGrid
              bedrooms={stay.bedrooms}
              bathrooms={stay.bathrooms}
              guestCount={stay.guestCount}
              type={property.type}
            />

            <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
              <PropertyMap location={property.location} />
            </div>
          </div>

          {/* Side column */}
          <div className="w-full flex flex-col gap-4">
            <ArrivalChecklist items={checklist} onToggle={toggleChecklist} />
            <RateYourStay />
            <AskAIBox />
          </div>
        </div>
      </div>
    </main>
  );
}

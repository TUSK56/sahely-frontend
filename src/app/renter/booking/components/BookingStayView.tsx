"use client";

import { useEffect, useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import { Loader2 } from "lucide-react";
import { getPropertyById } from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { FiAlertTriangle } from "react-icons/fi";
import { CiLock } from "react-icons/ci";
import { ArrivalChecklistSection } from "./ArrivalChecklistSection";
import { PropertyMap } from "../../property/components/PropertyMap";
import { BookingGallery } from "./BookingGallery";
import { PropertyDetailsGrid } from "./PropertyDetailsGrid";
import { RateYourStay } from "./RateYourStay";
import { AskAIBox } from "./AskAIBox";
import { BookingHeaderTabs } from "./BookingHeaderTabs";
import { useRouter } from "next/navigation";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { CONFIRMED_BOOKING_STATUS, PAID_PAYMENT_STATUS } from "@/src/features/bookings/classifyBookings";
import { PayNowButton } from "./PayNowButton";
export interface StayDetails {
  propertyId: string;
  bookingId?: string;
  bedrooms?: number;
  bathrooms?: number;
  guestCount: number;
  checkIn?: string;
  checkOut?: string;
  status?: string;
  paymentStatus?: string;
}

interface BookingStayViewProps {
  stay: StayDetails;
  activeTabLabel: "Active" | "Past";
  notFoundMessage: string;
}
export function BookingStayView({ stay, activeTabLabel, notFoundMessage }: BookingStayViewProps) {
  const [sosSent, setSosSent] = useState(false);
  const router = useRouter();
  const { basePath, supportPath } = useRoleBasePath();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPropertyById(stay.propertyId)
      .then((res) => {
        if (active) setProperty(res.data ?? null);
      })
      .catch(() => {
        if (active) setProperty(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [stay.propertyId]);

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
        </div>
      </main>
    );
  }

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

  const checkInLabel = stay.checkIn
    ? new Date(stay.checkIn).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : undefined;
  const checkOutLabel = stay.checkOut
    ? new Date(stay.checkOut).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : undefined;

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
              location={
                property.location
                  ? `${property.location.city}, ${property.location.country}`
                  : "North Coast, Egypt"
              }
              images={property.images}
              checkInLabel={checkInLabel}
              checkOutLabel={checkOutLabel}
              status={stay.status}
            />

            {/* Action buttons */}
            <div className="flex justify-center items-center gap-2">
              <button className="flex  items-center justify-center gap-2 rounded-xl border border-[#E4DCC9]
              bg-[#C5A572] px-6 py-2.5 text-sm font-semibold text-[#1A1A1A]
               transition-colors hover:bg-[#EDE4D3] cursor-pointer"  onClick={() => router.push(`${basePath}/booking/codeLocked`)}>
                <CiLock className="w-4 h-4" />
                Door Pascode
              </button>
              <button
          onClick={() => router.push(supportPath)}
                className="flex  items-center
                 justify-center gap-2 rounded-xl
                 bg-[#DC2626] px-6 py-2.5 text-sm
                  font-bold text-white shadow-sm
                  transition-colors hover:bg-[#C11F1F]
                  cursor-pointer"
              >
                <FiAlertTriangle className="w-4 h-4" />
                SOS
              </button>
              {stay.bookingId &&
                stay.status === CONFIRMED_BOOKING_STATUS &&
                stay.paymentStatus !== PAID_PAYMENT_STATUS && (
                  <PayNowButton
                    bookingId={stay.bookingId}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#1B2A41] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#243552] cursor-pointer disabled:opacity-60"
                  />
                )}
            </div>

            <PropertyDetailsGrid
              bedrooms={stay.bedrooms ?? property.bedrooms ?? 0}
              bathrooms={stay.bathrooms ?? property.bathrooms ?? 0}
              guestCount={stay.guestCount}
              type={property.type}
            />

            {property.location && (
              <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
                <PropertyMap location={property.location} />
              </div>
            )}
          </div>

          {/* Side column */}
          <div className="w-full flex flex-col gap-4">
            <ArrivalChecklistSection
              variant="active"
              bookingId={stay.bookingId}
              onReportIssue={() =>
                router.push(
                  `${basePath}/booking/ArrivalCheckList${
                    stay.bookingId ? `?id=${stay.bookingId}` : ""
                  }`
                )
              }
            />
            <RateYourStay />
            <AskAIBox />
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  ChevronLeft,
  Heart,
  Star,
  MapPin,
  Eye,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { updatePropertyListingStatus } from "@/src/services/ownerPropertyService";
import { getPropertyImages } from "@/src/lib/utils";

export default function ListingStatusPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { properties, isLoading, error, refetch } = useOwnerProperties();

  const property = properties.find((p) => p.id === params.id);
  const heroImage = property ? getPropertyImages(property)[0] : undefined;
  const [optimisticListed, setOptimisticListed] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const listed = optimisticListed ?? property?.status === "active";

  const location = property
    ? [property.city, property.governorate].filter(Boolean).join(", ") || "North Coast"
    : "";

  const handleToggleListed = async () => {
    if (!property || isSaving) return;
    // Only toggle between active (Listed) and paused (Not for rent).
    if (property.status !== "active" && property.status !== "paused") {
      setSaveError("Only Active or Not-for-rent listings can use this toggle.");
      return;
    }

    const nextListed = !listed;
    const nextStatus = nextListed ? "active" : "paused";
    setOptimisticListed(nextListed);
    setIsSaving(true);
    setSaveError(null);
    try {
      await updatePropertyListingStatus(property.id, nextStatus);
      await refetch();
      setOptimisticListed(null);
    } catch (e) {
      setOptimisticListed(null);
      setSaveError("Listing status updates aren't available yet — check back soon.");
    } finally {
      setIsSaving(false);
    }
  };

  const statusBadgeLabel =
    property?.status === "active"
      ? "Live · Bookable"
      : property?.status === "paused"
        ? "Not for Rent"
        : property
          ? property.status.replace("_", " ")
          : "";

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-listing-status w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-listing-status { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12 pt-6 max-w-full w-full">
          {isLoading && (
            <p className="text-[#5E6470] text-sm">Loading property...</p>
          )}

          {!isLoading && error && (
            <p className="text-[#D64545] text-sm">Couldn&apos;t load this property: {error}</p>
          )}

          {!isLoading && !error && !property && (
            <p className="text-[#5E6470] text-sm">
              This property couldn&apos;t be found in your portfolio.
            </p>
          )}

          {!isLoading && !error && property && (
            <>
              {/* Breadcrumb */}
              <p className="text-xs text-[#5E6470] mb-4">
                <span>Portfolio</span>
                <span className="mx-1.5">/</span>
                <span>{property.title}</span>
                <span className="mx-1.5">/</span>
                <span className="text-[#1A1A1A] font-medium">Listing Status</span>
              </p>

              <div className="grid grid-cols-3 items-center mb-6">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => router.push(`/owner/properties/${params.id}`)}
                    className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <h1 className="text-[#1A1A1A] font-bold text-3xl">Listing status</h1>
                </div>

                <p className="text-[#5E6470] text-sm text-center py-2.5">
                  How guests see {property.title} on the platform
                </p>

                <div />
              </div>

              {/* Listing preview card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5">
                <div className="relative w-full h-[280px] bg-[#EAEAEA]">
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#B8BCC4]">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </div>
                  )}
                  <span className="absolute top-4 left-4 flex items-center gap-1.5 bg-[#041B2A] text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        listed ? "bg-[#1B7A43]" : "bg-[#9AA1AC]"
                      }`}
                    />
                    {listed ? "Live · Bookable" : statusBadgeLabel || "Not for Rent"}
                  </span>
                  <button className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-[#1A1A1A]" />
                  </button>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <h2 className="text-white text-2xl font-bold drop-shadow-lg">{property.title}</h2>
                    <p className="text-white/85 text-sm font-medium mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {location}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1 font-semibold text-[#1A1A1A]">
                        <Star className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
                        {property.totalReviews > 0 ? Number(property.averageRating).toFixed(1) : "—"}
                        <span className="text-[#5E6470] font-normal">
                          · {property.totalReviews} reviews
                        </span>
                      </span>
                    </div>
                    <p className="text-[#1A1A1A] font-bold text-2xl">
                      EGP {Number(property.nightlyRate).toLocaleString()}{" "}
                      <span className="text-[#5E6470] text-sm font-medium">/night</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 text-[#1A1A1A] capitalize">
                      {property.propertyType}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 text-[#1A1A1A]">
                      {property.maxGuests} Guests
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 text-[#1A1A1A]">
                      {property.bedrooms} Bedrooms
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 text-[#1A1A1A]">
                      {property.bathrooms} Bathrooms
                    </span>
                  </div>
                </div>
              </div>

              {/* Visibility Control */}
              <div className="bg-white rounded-2xl px-6 py-9 shadow-sm border border-gray-100 mb-5">
                <div className="flex items-center gap-3 mb-4">
                  <Eye className="w-5 h-5 text-[#5E6470]" />
                  <div>
                    <p className="text-[#1A1A1A] font-semibold text-sm">Visibility Control</p>
                    <p className="text-[#5E6470] text-xs">Manage listing discoverability</p>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-[#F7F5F1] rounded-xl px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className={`w-5 h-5 ${listed ? "text-[#1B7A43]" : "text-[#5E6470]"}`} />
                    <div>
                      <p className="text-sm font-semibold text-[#1A1A1A]">
                        {listed ? "Listed" : "Not for Rent"}
                      </p>
                      <p className="text-xs text-[#5E6470]">
                        {listed
                          ? "Visible & accepting bookings"
                          : "Hidden from guests · shows under Paused"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleToggleListed}
                    aria-pressed={listed}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 disabled:opacity-60 ${
                      listed ? "bg-[#1B7A43]" : "bg-gray-200"
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        listed ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
                {saveError && (
                  <p className="text-[10px] text-[#D64545] mt-2">{saveError}</p>
                )}
              </div>

              {/* Protected listing period */}
              <div className="bg-[#F4EBE1] border border-[#C5A572]/30 rounded-2xl px-6 py-9">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#C5A572] flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[#8A6A2E] font-bold text-sm mb-1">Protected listing period</p>
                    <p className="text-[#5E6470] text-sm">
                      New listings stay live for their first month after going active.
                    </p>
                    <p className="text-[#5E6470] text-sm mt-2">
                      This keeps confirmed guests protected and is part of our{" "}
                      <button className="text-[#1A1A1A] font-semibold underline">
                        Terms &amp; Conditions
                      </button>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

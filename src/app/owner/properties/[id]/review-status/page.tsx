"use client";

import { useRouter, useParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  Star,
  MessageCircle,
  ImageIcon,
  ChevronLeft,
} from "lucide-react";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { getPropertyImages } from "@/src/lib/utils";

export default function ReviewStatusPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params?.id as string;
  const { properties, isLoading, error } = useOwnerProperties();

  const property = properties.find((p) => p.id === propertyId);
  const image = property ? getPropertyImages(property)[0] ?? "" : "";
  const location = property
    ? [property.city, property.governorate].filter(Boolean).join(", ") || "North Coast"
    : "";
  const propertyType = property?.propertyType
    ? property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)
    : "Property";

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] review-status w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .review-status { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12 pt-6 max-w-full w-full">
          {/* Breadcrumb */}
          <p className="text-xs text-[#5E6470] mb-4">
            <button
              onClick={() => router.push("/owner/properties")}
              className="hover:underline"
            >
              My Properties
            </button>
            <span className="mx-1.5">/</span>
            <span className="text-[#1A1A1A] font-medium">Review Status</span>
          </p>

          {isLoading && (
            <p className="text-[#5E6470] text-sm mb-6">Loading review status...</p>
          )}

          {!isLoading && error && (
            <p className="text-[#D64545] text-sm mb-6">
              Couldn&apos;t load this property: {error}
            </p>
          )}

          {!isLoading && !error && !property && (
            <p className="text-[#5E6470] text-sm mb-6">
              This property couldn&apos;t be found in your portfolio.
            </p>
          )}

          {!isLoading && !error && property && (
            <div className="w-full">
              <div className="flex items-center gap-3 mb-6">
                <button
                  onClick={() => router.push("/owner/properties")}
                  className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h1 className="text-[#1A1A1A] font-bold text-2xl">Under review</h1>
              </div>

              {/* Status banner — full width */}
              <div className="rounded-2xl bg-[#F7EAD0] border border-[#EAD3A0] px-4 sm:px-6 py-8 flex items-start gap-3 mb-6 w-full">
                <div className="w-9 h-9 rounded-lg bg-[#D97706] flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <p className="text-[#785A00] font-bold text-sm">
                    {property.status === "pending_review"
                      ? "Submitted — our team is reviewing"
                      : `Status: ${property.status.replace("_", " ")}`}
                  </p>
                  <p className="text-[#D97706] text-xs mt-0.5 font-medium">
                    Typical review time is 1–24 hours.
                  </p>
                </div>
              </div>

              {/* Property + actions use available width like property detail grids */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Property card — same visual language as My Properties ListingCard */}
                <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col sm:flex-row lg:flex-col xl:flex-row">
                  <div className="relative h-44 sm:h-auto sm:w-56 xl:w-64 shrink-0 bg-[#EAEAEA]">
                    {image ? (
                      <img
                        src={image}
                        alt={property.title}
                        className="w-full h-full object-cover min-h-[176px]"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[176px] flex items-center justify-center text-[#B8BCC4]">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                          <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </div>
                    )}
                    <span className="absolute top-3 right-3 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#D97706] text-white">
                      Under review
                    </span>
                  </div>

                  <div className="p-5 flex flex-col justify-center flex-1 min-w-0">
                    <h3 className="font-semibold text-[#1A1A1A] text-base mb-0.5 truncate">
                      {property.title}
                    </h3>
                    <p className="text-[#5E6470] text-xs mb-2">
                      {propertyType} · {location}
                      {property.areaSqm ? ` · ${property.areaSqm} m²` : ""}
                    </p>
                    <p className="text-xs text-[#D97706] mb-3">
                      Submitted — our team is reviewing (1–24h)
                    </p>
                    {property.totalReviews > 0 && (
                      <p className="flex items-center gap-1 text-xs text-[#5E6470] mb-2">
                        <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                        <span className="font-semibold text-[#1A1A1A]">
                          {Number(property.averageRating).toFixed(1)}
                        </span>
                      </p>
                    )}
                    <p className="text-[#1A1A1A] font-bold text-sm">
                      EGP {Number(property.nightlyRate).toLocaleString()}{" "}
                      <span className="text-[#5E6470] font-medium text-xs">/night</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  {/* Support contact — navigation preserved */}
                  <div className="bg-white rounded-2xl px-5 py-6 shadow-sm border border-gray-100 flex items-center justify-between gap-3 flex-1">
                    <div className="min-w-0">
                      <p className="text-[#1A1A1A] text-sm font-bold truncate">
                        Chat with the Sahely team
                      </p>
                      <p className="text-[#5E6470] text-xs truncate">
                        Questions about this submission? Reach out anytime.
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        router.push(`/owner/properties/${propertyId}/chat`)
                      }
                      className="w-10 h-10 rounded-full bg-[#1B2A41] hover:bg-[#243652] transition-colors flex items-center justify-center shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
                    >
                      <MessageCircle className="w-4.5 h-4.5 text-white" />
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      router.push(`/owner/properties/${propertyId}/edit`)
                    }
                    className="w-full bg-[#1B2A41] hover:bg-[#243652] transition-colors text-white text-sm font-bold py-3.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572]"
                  >
                    Make changes &amp; resubmit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

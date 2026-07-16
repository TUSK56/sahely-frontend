"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Navbar from "@/src/components/shared/Navbar";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import { ReviewsList } from "../components/ReviewsList";
import { PropertyMap } from "../components/PropertyMap";
import { HouseRules } from "../components/HouseRules";
import { PropertyDescription } from "../components/PropertyDescription";
import { PropertyHeader } from "../components/PropertyHeader";
import { PropertyGallery } from "../components/PropertyGallery";
import { PropertyHighlights } from "../components/PropertyHighlights";
import {
  getPropertyById,
  getPropertyAvailability,
  requestEmergencyLockAccess,
  submitPropertyForReview
} from "@/src/app/renter/propertyService";
import type { Property } from "@/src/types/property";
import { Loader2, AlertCircle, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function PropertyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);

  // States for actions
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function loadPropertyData() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);
        
        const detailsRes = await getPropertyById(id);
        if (detailsRes.data) {
          setProperty(detailsRes.data);
        } else {
          throw new Error("No data returned");
        }

        // Load availability status asynchronously
        try {
          const availRes = await getPropertyAvailability(id);
          if (availRes.data) {
            setAvailable(availRes.data.available);
          }
        } catch (availErr) {
          console.error("Failed to load availability", availErr);
        }

      } catch (err) {
        console.error("Failed to load property details:", err);
        setError("Failed to fetch property details. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadPropertyData();
  }, [id]);

  const handleEmergencyAccess = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      setActionMessage(null);
      const res = await requestEmergencyLockAccess(id, "Guest locked out");
      setActionMessage({
        type: "success",
        text: res.message || "Emergency access granted. Lock has been unlocked."
      });
    } catch (err) {
      console.error(err);
      setActionMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to request emergency access."
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      setActionMessage(null);
      const res = await submitPropertyForReview(id);
      setActionMessage({
        type: "success",
        text: res.message || "Property submitted for review successfully."
      });
    } catch (err) {
      console.error(err);
      setActionMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to submit property for review."
      });
    } finally {
      setActionLoading(false);
    }
  };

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

  if (error || !property) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-[#5E6470] text-sm">
          <AlertCircle className="h-6 w-6 text-red-500" />
          {error || "Property not found."}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />
      <PropertyGallery title={property.title} imageUrl={property.images?.[0] || ""} />

      <div className="px-3 sm:px-5 lg:px-6 py-5 space-y-6">
        <PropertyHeader property={property} />
        
        {available !== null && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 ${available ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}>
            {available ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-red-600" />
            )}
            <span className="text-xs font-semibold">
              Availability: {available ? "This property is available for booking" : "This property is currently unavailable"}
            </span>
          </div>
        )}

        <PropertyDescription description={property.description ?? ""} />
        <PropertyHighlights highlights={property.highlights ?? []} />
        <HouseRules rules={property.houseRules ?? []} />
        {property.location && <PropertyMap location={property.location} />}
        <ReviewsList
          reviews={property.reviews ?? []}
          totalReviews={property.reviewCount ?? 0}
          rating={property.rating ?? 0}
          isLoading={false}
          onLoadMore={() => {}}
        />
        
        {/* Controls and Actions Panel */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-[#1B2A41] text-base">Property Controls</h3>
          <p className="text-xs text-[#5E6470]">Perform emergency overrides or submit status updates.</p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleEmergencyAccess}
              disabled={actionLoading}
              className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              Emergency Lock Access
            </button>
            <button
              onClick={handleSubmitForReview}
              disabled={actionLoading}
              className="bg-[#1B2A41] hover:bg-[#243652] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              Submit Property for Review
            </button>
          </div>
          {actionMessage && (
            <p className={`text-xs font-semibold ${actionMessage.type === "success" ? "text-green-600" : "text-red-600"}`}>
              {actionMessage.text}
            </p>
          )}
        </div>

        <button
          onClick={() => router.push(`${basePath}/payDetails?propertyId=${property.id}`)}
          className="w-full rounded-xl bg-[#1B2A41] py-3.5 text-sm font-bold text-white shadow transition hover:bg-[#243552] cursor-pointer"
        >
          Book Now
        </button>
      </div>
    </main>
  );
}


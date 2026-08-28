"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/src/components/shared/Navbar";
import { useOwnerSearchQuery } from "@/src/features/context/OwnerSearchContext";
import {
  Star,
  Plus,
  ChevronRight,
  CalendarDays,
  ChevronLeft,
  Trash2,
} from "lucide-react";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { usePendingOwnerRequests } from "@/src/features/hooks/usePendingOwnerRequests";
import type { OwnerProperty, OwnerPropertyStatus } from "@/src/types/ownerProperty";
import { formatCurrency, getPropertyImages } from "@/src/lib/utils";
import ListingVisibilityControl, {
  listingStatusBadge,
} from "./components/ListingVisibilityControl";

interface OwnerListing {
  id: string;
  title: string;
  type: string;
  location: string;
  size: number;
  floors?: number;
  status: OwnerPropertyStatus;
  image: string;
  rating?: number;
  occupancy?: number;
  views?: number;
  note?: string;
}

function mapToListing(p: OwnerProperty): OwnerListing {
  const location = [p.city, p.governorate].filter(Boolean).join(", ") || "North Coast";

  return {
    id: p.id,
    title: p.title,
    type: p.propertyType
      ? p.propertyType.charAt(0).toUpperCase() + p.propertyType.slice(1)
      : "Property",
    location,
    size: p.areaSqm ?? 0,
    floors: p.floorNumber ?? undefined,
    status: p.status,
    image: getPropertyImages(p)[0] ?? "",
    rating: p.totalReviews > 0 ? Number(p.averageRating) : undefined,
    note:
      p.status === "pending_review"
        ? "Submitted — our team is reviewing (1–24h)"
        : p.status === "draft"
        ? "Listing incomplete — finish setup"
        : p.status === "inactive"
        ? "Hidden from search; not bookable"
        : p.status === "suspended"
        ? "Suspended — contact support"
        : undefined,
  };
}

const filters = [
  { key: "all", label: "All" },
  { key: "active", label: "Live" },
  { key: "inactive", label: "Unlisted" },
  { key: "pending_review", label: "In review" },
  { key: "draft", label: "Draft" },
  { key: "suspended", label: "Suspended" },
] as const;

function ListingCard({
  listing,
  onOpen,
  onDelete,
  onStatusChange,
}: {
  listing: OwnerListing;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: OwnerPropertyStatus) => void;
}) {
  const router = useRouter();
  const badge = listingStatusBadge[listing.status] ?? {
    label: listing.status.replace("_", " "),
    className: "bg-[#EFEFEF] text-[#5E6470]",
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <button onClick={() => onOpen(listing.id)} className="block w-full text-left">
        <div className="relative h-40 bg-[#EAEAEA]">
          {listing.image ? (
            <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#B8BCC4]">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
          )}
          <span className={`absolute top-3 right-3 text-[10px] font-semibold px-2.5 py-1 rounded-full ${badge.className}`}>
            {badge.label}
          </span>
        </div>

        <div className="p-4 pb-0">
          <h3 className="font-semibold text-[#1A1A1A] text-sm mb-0.5">{listing.title}</h3>
          <p className="text-[#5E6470] text-xs mb-2">
            {listing.type} · {listing.location}
            {listing.size ? ` · ${listing.size} m²` : ""}
            {listing.floors ? ` · ${listing.floors} floors` : ""}
          </p>

          {listing.status === "active" ? (
            <p className="flex items-center gap-3 text-xs text-[#5E6470] mb-3">
              {listing.rating !== undefined && (
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                  <span className="font-semibold text-[#1A1A1A]">{listing.rating.toFixed(1)}</span>
                </span>
              )}
              {listing.occupancy !== undefined && <span>{listing.occupancy}% occ.</span>}
              {listing.views !== undefined && <span>{listing.views.toLocaleString()} views</span>}
            </p>
          ) : (
            <p
              className={`text-xs mb-3 ${
                listing.status === "pending_review" || listing.status === "suspended"
                  ? "text-[#D97706]"
                  : "text-[#5E6470]"
              }`}
            >
              {listing.note}
            </p>
          )}
        </div>
      </button>

      <div className="px-4 pb-4">
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-50 text-xs font-semibold flex-wrap">
          {listing.status === "active" && (
            <>
              <button className="text-[#C5A572] hover:underline">Insights</button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/owner/properties/${listing.id}/edit`);
                }}
                className="text-[#1A1A1A] hover:underline"
              >
                Edit
              </button>
              <ListingVisibilityControl
                propertyId={listing.id}
                propertyTitle={listing.title}
                status={listing.status}
                variant="inline"
                onStatusChange={(status) => onStatusChange(listing.id, status)}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push("/owner/support/sos");
                }}
                className="text-[#D64545] hover:underline"
              >
                SOS
              </button>
            </>
          )}
          {listing.status === "draft" && (
            <button className="text-[#C5A572] hover:underline">Continue setup</button>
          )}
          {listing.status === "pending_review" && (
            <button className="text-[#1A1A1A] hover:underline">View submission status</button>
          )}
          {listing.status === "inactive" && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/owner/properties/${listing.id}/edit`);
                }}
                className="text-[#1A1A1A] hover:underline"
              >
                Edit
              </button>
              <ListingVisibilityControl
                propertyId={listing.id}
                propertyTitle={listing.title}
                status={listing.status}
                variant="inline"
                onStatusChange={(status) => onStatusChange(listing.id, status)}
              />
            </>
          )}
          {listing.status === "suspended" && (
            <ListingVisibilityControl
              propertyId={listing.id}
              propertyTitle={listing.title}
              status={listing.status}
              variant="inline"
              onStatusChange={(status) => onStatusChange(listing.id, status)}
            />
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(listing.id);
            }}
            className="text-[#D64545] hover:underline flex items-center gap-1 ml-auto"
          >
            <Trash2 className="w-3 h-3" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function AddPropertyCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#C5A572] transition-colors flex flex-col items-center justify-center gap-3 py-10 text-center bg-white"
    >
      <div className="w-11 h-11 rounded-full bg-[#F4EBE1] flex items-center justify-center">
        <Plus className="w-5 h-5 text-[#C5A572]" />
      </div>
      <div>
        <p className="text-[#1A1A1A] text-sm font-semibold">Add New Property</p>
        <p className="text-[#5E6470] text-xs mt-0.5">Expand your portfolio with a new listing.</p>
      </div>
    </button>
  );
}

export default function OwnerPropertiesPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const { properties, isLoading, error, removeProperty, patchPropertyStatus } =
    useOwnerProperties();
  const {
    requests: pendingRequests,
    isLoading: isPendingLoading,
    error: pendingError,
    approve: approvePendingRequest,
    reject: declinePendingRequest,
  } = usePendingOwnerRequests();
  const searchQuery = useOwnerSearchQuery();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await removeProperty(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Failed to delete property.");
    } finally {
      setIsDeleting(false);
    }
  };

  const visibleListings = properties
    .filter((p) => p.status !== "deleted")
    .map(mapToListing);

  const filteredListings = visibleListings.filter((l) => {
    if (filter === "all") return true;
    return l.status === filter;
  });

  // Text search on top of the status filter — only committed on Enter
  // (see Navbar: owner pages don't live-filter as you type).
  const searchedListings = filteredListings.filter(
    (l) =>
      searchQuery.trim() === "" ||
      l.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-properties w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-properties { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          <p className="text-xs text-[#5E6470] mb-4">
            <span className="text-[#5E6470]">Portfolio</span>
            <span className="mx-1.5">/</span>
            <span className="text-[#1A1A1A] font-medium">My Properties</span>
          </p>

          <div className="flex items-center gap-2 sm:gap-3 mb-3 overflow-x-auto pb-1.5 scrollbar-none flex-nowrap">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4EBE1] ${
                  filter === f.key
                    ? "bg-[#1B2A41] text-white"
                    : "bg-white text-[#5E6470] hover:bg-gray-100 border border-gray-100"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="text-[#5E6470] text-xs sm:text-sm mb-5 sm:mb-6">
            Manage and monitor performance across your {visibleListings.length} listed properties.
            {searchQuery.trim() !== "" && (
              <span className="text-[#1A1A1A] font-medium">
                {" "}
                Showing results for &quot;{searchQuery.trim()}&quot;.
              </span>
            )}
          </p>

          {isLoading && (
            <p className="text-[#5E6470] text-sm mb-6">Loading your properties...</p>
          )}
          {error && !isLoading && (
            <p className="text-[#D64545] text-sm mb-6">Couldn&apos;t load properties: {error}</p>
          )}

          {!isLoading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {searchedListings.length === 0 ? (
                <div className="col-span-1 sm:col-span-2 lg:col-span-3 bg-white rounded-2xl px-6 py-10
                 text-center border border-gray-100">
                  <p className="text-[#5E6470] text-sm">
                    {searchQuery.trim() !== ""
                      ? `No properties match "${searchQuery.trim()}".`
                      : filter !== "all"
                      ? `No ${filter} properties yet.`
                      : "You don't have any properties yet."}
                  </p>
                </div>
              ) : (
                searchedListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    onOpen={(id) => {
                      const target = visibleListings.find((l) => l.id === id);
                      if (target?.status === "pending_review") {
                        router.push(`/owner/properties/${id}/review-status`);
                      } else {
                        router.push(`/owner/properties/${id}`);
                      }
                    }}
                    onDelete={(id) => {
                      const target = searchedListings.find((l) => l.id === id);
                      setDeleteTarget({ id, title: target?.title ?? "this property" });
                    }}
                    onStatusChange={patchPropertyStatus}
                  />
                ))
              )}
              {filter === "all" && searchQuery.trim() === "" && (
                <AddPropertyCard onClick={() => router.push("/owner/properties/new")} />
              )}
            </div>
          )}

          <button
            onClick={() => router.push("/owner/booking")}
            className="relative w-full bg-[#1B2A41] hover:bg-[#243652] transition-colors rounded-2xl px-6 py-7 flex items-center justify-center gap-2 mb-8"
          >
            <CalendarDays className="w-5 h-5 text-white" />
            <span className="text-white text-sm font-semibold">Bookings</span>
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#C5A572] text-[#1B2A41] text-[10px] font-bold flex items-center justify-center">
              2
            </span>
          </button>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[#1A1A1A] font-bold text-lg">Pending Requests</h2>
              <button
                onClick={() => router.push("/owner/requests")}
                className="text-[#C5A572] text-sm font-semibold hover:underline"
              >
                View all · {pendingRequests.length}
              </button>
            </div>
            {isPendingLoading ? (
              <p className="text-[#5E6470] text-sm">Loading pending requests...</p>
            ) : pendingError ? (
              <p className="text-[#D64545] text-sm">
                Couldn&apos;t load pending requests: {pendingError}
              </p>
            ) : pendingRequests.length === 0 ? (
              <div className="bg-white rounded-2xl px-6 py-8 text-center border border-gray-100">
                <p className="text-[#5E6470] text-sm">No pending requests right now.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 relative">
                <Link
                  href={`/owner/requests/${pendingRequests[0]!.id}`}
                  className="absolute top-5 right-5 text-[#5E6470] hover:text-[#1A1A1A] transition-colors"
                  aria-label="View request details"
                >
                  <ChevronRight className="w-5 h-5" />
                </Link>

                <Link href={`/owner/requests/${pendingRequests[0]!.id}`} className="flex items-center gap-3">
                  <img
                    src={pendingRequests[0]!.guestAvatar || "/images/profileInfo.jpg"}
                    alt={pendingRequests[0]!.guestName}
                    className="w-12 h-12 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/profileInfo.jpg";
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-base font-bold text-[#1A1A1A]">{pendingRequests[0]!.guestName}</p>
                      {pendingRequests[0]!.rating !== undefined && (
                        <>
                          <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                          <span className="text-sm font-semibold text-[#5E6470]">{pendingRequests[0]!.rating}</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-[#5E6470] mt-0.5">
                      {pendingRequests[0]!.propertyName} · {pendingRequests[0]!.dateRange}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-2 mt-4">
                  {[pendingRequests[0]!.guestsInfo, formatCurrency(pendingRequests[0]!.price)].map((tag) => (
                    <span key={tag} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#1B2A41] text-[#C5A572]">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="border-t border-gray-100 mt-4 pt-4 flex items-center gap-3">
                  <button
                    onClick={() => approvePendingRequest(pendingRequests[0]!.id)}
                    className="flex-1 bg-[#1B7A43] text-white text-sm font-bold py-4 rounded-xl hover:bg-[#166135] transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => declinePendingRequest(pendingRequests[0]!.id)}
                    className="flex-1 border-2 border-[#D64545] text-[#D64545] text-sm font-bold py-4 rounded-xl hover:bg-[#D64545]/5 transition-colors"
                  >
                    Decline
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-[#5E6470] text-xs">
              Showing {searchedListings.length} of {visibleListings.length} properties
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled
                className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full text-[#B8BCC4] cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <button className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full text-[#1A1A1A] hover:bg-white transition-colors">
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl mx-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-[#D64545]" />
              </div>
              <h3 className="text-lg font-bold text-[#1B2A41]">Delete Property</h3>
            </div>
            <p className="text-sm text-[#5E6470] mb-1">
              Are you sure you want to delete <strong className="text-[#1A1A1A]">{deleteTarget.title}</strong>?
            </p>
            <p className="text-xs text-[#5E6470] mb-5">
              This action will soft-delete the property. It will be hidden from all listings.
            </p>
            {deleteError && (
              <p className="text-xs text-red-500 mb-3">{deleteError}</p>
            )}
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setDeleteTarget(null); setDeleteError(null); }}
                disabled={isDeleting}
                className="flex-1 border border-gray-200 text-[#1A1A1A] text-sm font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="flex-1 bg-[#D64545] text-white text-sm font-bold py-3 rounded-xl hover:bg-[#c03b3b] transition-colors disabled:opacity-50"
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
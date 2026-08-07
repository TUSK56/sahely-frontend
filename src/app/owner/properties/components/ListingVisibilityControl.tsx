"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, AlertTriangle } from "lucide-react";
import {
  unlistProperty,
  relistProperty,
  listingVisibilityErrorMessage,
  getApiErrorCode,
} from "@/src/services/ownerPropertyService";
import { ApiError } from "@/src/lib/api/client";
import type { OwnerPropertyStatus } from "@/src/types/ownerProperty";

export const listingStatusBadge: Record<
  string,
  { label: string; className: string; hint?: string }
> = {
  active: { label: "Live", className: "bg-[#1B7A43] text-white" },
  inactive: {
    label: "Unlisted",
    className: "bg-[#5E6470] text-white",
    hint: "Hidden from search; not bookable",
  },
  suspended: {
    label: "Suspended by Sahely",
    className: "bg-[#D97706] text-white",
    hint: "Suspended — contact support",
  },
  draft: { label: "Draft", className: "bg-[#EFEFEF] text-[#5E6470]" },
  pending_review: { label: "In review", className: "bg-[#D97706] text-white" },
};

interface ListingVisibilityControlProps {
  propertyId: string;
  propertyTitle: string;
  status: OwnerPropertyStatus;
  /** Called with the confirmed status after a successful unlist/relist. */
  onStatusChange: (status: OwnerPropertyStatus) => void;
  /** Compact text-button row for listing cards; default is a full panel. */
  variant?: "panel" | "inline";
}

export default function ListingVisibilityControl({
  propertyId,
  propertyTitle,
  status,
  onStatusChange,
  variant = "panel",
}: ListingVisibilityControlProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const canToggle = status === "active" || status === "inactive";
  const badge = listingStatusBadge[status] ?? {
    label: status.replace("_", " "),
    className: "bg-[#EFEFEF] text-[#5E6470]",
  };

  const clearError = () => {
    setError(null);
    setErrorCode(null);
  };

  const handleUnlistConfirm = async () => {
    setIsSubmitting(true);
    clearError();
    try {
      const res = await unlistProperty(propertyId);
      onStatusChange(res.status);
      setIsConfirmOpen(false);
    } catch (err) {
      setError(listingVisibilityErrorMessage(err));
      setErrorCode(getApiErrorCode(err) ?? null);
      // Keep dialog open for ERR_ACTIVE_BOOKINGS so the message stays prominent.
      if (!(err instanceof ApiError && (err.status === 409 || getApiErrorCode(err) === "ERR_ACTIVE_BOOKINGS"))) {
        setIsConfirmOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRelist = async () => {
    setIsSubmitting(true);
    clearError();
    try {
      const res = await relistProperty(propertyId);
      onStatusChange(res.status);
    } catch (err) {
      setError(listingVisibilityErrorMessage(err));
      setErrorCode(getApiErrorCode(err) ?? null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const bookingsHref = "/owner/booking/upcoming";

  const errorBlock =
    error && (
      <div
        role="alert"
        className={`mt-2 rounded-xl px-3 py-2.5 text-xs ${
          errorCode === "ERR_ACTIVE_BOOKINGS"
            ? "bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]"
            : "text-[#D64545]"
        }`}
      >
        <div className="flex items-start gap-2">
          {errorCode === "ERR_ACTIVE_BOOKINGS" && (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-medium leading-snug">{error}</p>
            {errorCode === "ERR_ACTIVE_BOOKINGS" && (
              <Link
                href={bookingsHref}
                className="inline-block mt-1.5 font-semibold underline hover:no-underline"
              >
                View bookings
              </Link>
            )}
          </div>
        </div>
      </div>
    );

  if (variant === "inline") {
    return (
      <span className="relative inline-flex flex-col items-end">
        {status === "suspended" && (
          <span className="text-[#D97706] text-xs font-semibold">
            Suspended — contact support
          </span>
        )}
        {status === "active" && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={(e) => {
              e.stopPropagation();
              clearError();
              setIsConfirmOpen(true);
            }}
            className="text-[#5E6470] hover:text-[#1A1A1A] hover:underline disabled:opacity-50 flex items-center gap-1"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
            Take offline
          </button>
        )}
        {status === "inactive" && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={(e) => {
              e.stopPropagation();
              void handleRelist();
            }}
            className="text-[#1B7A43] hover:underline disabled:opacity-50 flex items-center gap-1"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
            Put back online
          </button>
        )}
        {error && !isConfirmOpen && (
          <div className="absolute top-full right-0 z-20 mt-1 w-64">{errorBlock}</div>
        )}
        {isConfirmOpen && (
          <UnlistConfirmDialog
            propertyTitle={propertyTitle}
            isSubmitting={isSubmitting}
            error={error}
            errorCode={errorCode}
            bookingsHref={bookingsHref}
            onCancel={() => {
              if (!isSubmitting) {
                setIsConfirmOpen(false);
                clearError();
              }
            }}
            onConfirm={handleUnlistConfirm}
          />
        )}
      </span>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          {status === "active" ? (
            <Eye className="w-5 h-5 text-[#1B7A43]" />
          ) : (
            <EyeOff className="w-5 h-5 text-[#5E6470]" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[#1A1A1A] font-semibold text-sm">Listing visibility</p>
              <span
                className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${badge.className}`}
              >
                {badge.label}
              </span>
            </div>
            <p className="text-[#5E6470] text-xs mt-0.5">
              {badge.hint ??
                (status === "active"
                  ? "Visible in search and accepting bookings"
                  : "Manage whether guests can find and book this property")}
            </p>
          </div>
        </div>

        {status === "suspended" && (
          <p className="text-sm text-[#D97706] font-medium bg-[#FFF7ED] rounded-xl px-4 py-3">
            Suspended — contact support. You can&apos;t change visibility while Sahely has
            suspended this listing.
          </p>
        )}

        {canToggle && (
          <div className="flex items-center gap-3">
            {status === "active" ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  clearError();
                  setIsConfirmOpen(true);
                }}
                className="flex items-center gap-2 bg-[#1B2A41] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#243652] transition-colors disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Take offline
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleRelist()}
                className="flex items-center gap-2 bg-[#1B7A43] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#166135] transition-colors disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Put back online
              </button>
            )}
          </div>
        )}

        {errorBlock}
      </div>

      {isConfirmOpen && (
        <UnlistConfirmDialog
          propertyTitle={propertyTitle}
          isSubmitting={isSubmitting}
          error={error}
          errorCode={errorCode}
          bookingsHref={bookingsHref}
          onCancel={() => {
            if (!isSubmitting) {
              setIsConfirmOpen(false);
              clearError();
            }
          }}
          onConfirm={handleUnlistConfirm}
        />
      )}
    </>
  );
}

function UnlistConfirmDialog({
  propertyTitle,
  isSubmitting,
  error,
  errorCode,
  bookingsHref,
  onCancel,
  onConfirm,
}: {
  propertyTitle: string;
  isSubmitting: boolean;
  error: string | null;
  errorCode: string | null;
  bookingsHref: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl mx-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="unlist-dialog-title"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-[#F4EBE1] flex items-center justify-center">
            <EyeOff className="w-5 h-5 text-[#5E6470]" />
          </div>
          <h3 id="unlist-dialog-title" className="text-lg font-bold text-[#1B2A41]">
            Take listing offline
          </h3>
        </div>
        <p className="text-sm text-[#5E6470] mb-5 leading-relaxed">
          Take &apos;{propertyTitle}&apos; offline? It will be removed from search and can&apos;t
          be booked until you put it back. Existing guests are not affected.
        </p>
        {error && (
          <div
            role="alert"
            className={`mb-4 rounded-xl px-3 py-2.5 text-xs ${
              errorCode === "ERR_ACTIVE_BOOKINGS"
                ? "bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]"
                : "bg-red-50 text-[#D64545]"
            }`}
          >
            <p className="font-medium leading-snug">{error}</p>
            {errorCode === "ERR_ACTIVE_BOOKINGS" && (
              <Link
                href={bookingsHref}
                className="inline-block mt-1.5 font-semibold underline hover:no-underline"
              >
                View bookings
              </Link>
            )}
          </div>
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 border border-gray-200 text-[#1A1A1A] text-sm font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="flex-1 bg-[#1B2A41] text-white text-sm font-bold py-3 rounded-xl hover:bg-[#243652] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? "Working…" : "Take offline"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useProfile } from "@/src/features/hooks/useProfile";
import type { Notification } from "@/src/types/notifications";

// Maps the authenticated user's role (src/types/profile.ts's `role` — the
// same field BrokerRoleGuard.tsx and welcome/page.tsx already trust as the
// source of truth for "who is logged in") to the base path used by the
// Renter-Mode reuse wrapper for /payment-request. Deliberately NOT
// useRoleBasePath(): that context is only ever set inside Renter-Mode
// wrapped page trees (Broker's/Owner's own non-renter-mode pages — where
// the Navbar and this notification handler also render — never wrap it),
// so outside those trees it silently falls back to its default, "/renter",
// no matter who's actually logged in. That mismatch was the root cause of
// every notification opening /renter/payment-request regardless of role.
function paymentRequestBasePathForRole(role: string | undefined): string {
  return role?.toLowerCase() === "broker" ? "/broker" : "/renter";
}

/**
 * The one place a notification click is handled — reused by both the full
 * notifications page and the Navbar dropdown, so opening a notification
 * never behaves differently depending on where it was clicked from.
 *
 * A booking-related notification (approved, confirmed, cancelled, expired —
 * whatever real type the backend sends) carries metadata.bookingId.
 *
 * - Owner: the notification is about a request they need to act on, not a
 *   payment they need to make — goes to the existing Request Details page,
 *   keyed by the exact same id `approveOwnerBooking`/`rejectOwnerBooking`/
 *   `getOwnerRequestDetail` already use (see owner/requests/[id]/page.tsx).
 * - Renter / Broker (Renter Mode): goes to the existing payment-request
 *   page under that role's own base path, which shows Pay Now, a real
 *   status, or redirects to My Bookings itself once paid.
 */
export function useOpenNotification(markAsRead: (id: string) => Promise<boolean>) {
  const router = useRouter();
  const { profile } = useProfile();
  const role = profile?.role?.toLowerCase();

  return (notif: Notification) => {
    if (!notif.isRead) {
      void markAsRead(notif.id);
    }

    const bookingId = notif.metadata?.bookingId;
    if (!bookingId) return;

    if (role === "owner") {
      router.push(`/owner/requests/${encodeURIComponent(bookingId)}`);
      return;
    }

    const basePath = paymentRequestBasePathForRole(role);
    router.push(`${basePath}/payment-request?bookingId=${encodeURIComponent(bookingId)}`);
  };
}

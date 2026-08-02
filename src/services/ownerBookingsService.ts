import { apiFetch } from "@/src/lib/api/client";
import { formatDate, getPropertyImages, piastresToEgp } from "@/src/lib/utils";
import { getMyProperties } from "@/src/services/ownerPropertyService";
import type { OwnerProperty } from "@/src/types/ownerProperty";
import type {
  ActiveBookingCard,
  GetOwnerBookingsResponse,
  OwnerBooking,
  PastBookingCard,
} from "@/src/types/ownerBookings";
import type { DetailQuickFact, UpcomingRenterBookingDetail, UpcomingRenterCard } from "@/src/types/ownerRenters";
import type { ActiveBookingDetail } from "@/src/app/owner/booking/active/data/types";
import type { PastBookingDetail } from "@/src/app/owner/booking/past/data/types";
import type {
  ApprovedRequest,
  DeclinedRequest,
  PendingRequest,
  RequestDetail,
} from "@/src/app/owner/requests/data/types";

const FALLBACK_PROPERTY_IMAGE = "/images/property.png";
const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

// booking.totalCharged/ownerPayout are raw Booking-entity fields, returned in
// PIASTRES — confirmed live on the sibling GET /bookings/my endpoint's
// identical camelCase `totalCharged` field (see normalizeBookingItem in
// src/app/renter/booking/bookingService.ts). This is the single place every
// raw OwnerBooking[] this service fetches gets converted to EGP, so every
// mapper below (cards, details, requests) can read totalCharged/ownerPayout
// directly as already-normalized EGP — no mapper does its own conversion.
function normalizeOwnerBookingMoney(booking: OwnerBooking): OwnerBooking {
  return {
    ...booking,
    totalCharged: piastresToEgp(booking.totalCharged),
    ownerPayout: piastresToEgp(booking.ownerPayout),
  };
}

export async function getOwnerBookingsByType(type: string): Promise<OwnerBooking[]> {
  const res = await apiFetch<GetOwnerBookingsResponse>(
    `/bookings/owner/bookings?type=${encodeURIComponent(type)}`,
    { method: "GET" }
  );
  return Array.isArray(res.data) ? res.data.map(normalizeOwnerBookingMoney) : [];
}

// Dedicated Requests-tab endpoint — distinct from GET /bookings/owner/bookings
// above, which backs the Active/Past/Upcoming booking pages. Same raw
// OwnerBooking entity shape and money normalization, just a different
// resource for the Requests tabs (Approved/Declined) on the Owner side.
export async function getOwnerRequestsByType(type: string): Promise<OwnerBooking[]> {
  const res = await apiFetch<GetOwnerBookingsResponse>(
    `/bookings/owner/requests?type=${encodeURIComponent(type)}`,
    { method: "GET" }
  );
  return Array.isArray(res.data) ? res.data.map(normalizeOwnerBookingMoney) : [];
}

function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function resolveGuestName(booking: OwnerBooking): string {
  return [booking.renter?.firstName, booking.renter?.lastName].filter(Boolean).join(" ").trim() || "Renter";
}

// Confirmed live on GET /bookings/pending-approval: both booking.renterId
// and booking.renter.id carry the same real user id. Neither is guaranteed
// present on every booking-type endpoint, so this resolves to undefined
// rather than a fabricated value when both are missing.
function resolveRenterId(booking: OwnerBooking): string | undefined {
  return booking.renterId || booking.renter?.id || undefined;
}

function resolvePropertyName(property?: OwnerProperty): string {
  return property?.title || "Property";
}

function resolvePropertyLocation(property?: OwnerProperty): string {
  return [property?.city, property?.governorate].filter(Boolean).join(", ") || property?.addressLine1 || "";
}

function resolvePropertyImage(property?: OwnerProperty): string {
  return getPropertyImages(property)[0] ?? FALLBACK_PROPERTY_IMAGE;
}

function formatDateRange(checkIn: string, checkOut: string): string {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return [checkIn, checkOut].filter(Boolean).join(" - ");
  }

  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(start);
  if (checkIn === checkOut) return `${weekday} ${start.getDate()}`;

  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) return `${weekday} ${start.getDate()}-${end.getDate()}`;

  const endLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(end);
  return `${weekday} ${start.getDate()} - ${endLabel}`;
}

// The API has no free-text status message field, so this is derived from
// checkedInAt (the only real signal available) instead of being invented;
// falls back to a nights count when checkedInAt is missing.
function resolveStatusNote(booking: OwnerBooking): string {
  if (booking.checkedInAt) {
    const checkedInDate = new Date(booking.checkedInAt);
    if (!Number.isNaN(checkedInDate.getTime())) {
      const isToday = checkedInDate.toDateString() === new Date().toDateString();
      if (isToday) return "Checked in today";
      const formatted = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(checkedInDate);
      return `Checked in ${formatted}`;
    }
  }
  return pluralize(booking.numberOfNights, "night");
}

async function getOwnerPropertiesById(): Promise<Map<string, OwnerProperty>> {
  const properties = await getMyProperties().catch(() => [] as OwnerProperty[]);
  return new Map(properties.map((p) => [p.id, p]));
}

export function mapOwnerBookingToActiveCard(booking: OwnerBooking, property?: OwnerProperty): ActiveBookingCard {
  return {
    id: booking.id,
    propertyName: resolvePropertyName(property),
    propertyInfo: resolvePropertyLocation(property),
    image: resolvePropertyImage(property),
    hostName: resolveGuestName(booking),
    hostAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    statusNote: resolveStatusNote(booking),
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
  };
}

// CheckInDateTime/CheckOutDateTime — the only two timestamps the booking
// business contract allows lifecycle decisions to use. `checkIn`/`checkOut`
// take priority — they're this endpoint's own base fields; `checkInAt`/
// `checkOutAt` are an unconfirmed, optional addition inferred from a
// *different* endpoint's shape and only serve as a fallback for the rare
// case checkIn/checkOut are themselves empty. Trusting checkInAt/checkOutAt
// over checkIn/checkOut was the exact bug that let a booking whose real
// checkOut had already passed keep evaluating as still-Upcoming.
function getCheckInDateTime(booking: OwnerBooking): number {
  return new Date(booking.checkIn || booking.checkInAt || "").getTime();
}

function getCheckOutDateTime(booking: OwnerBooking): number {
  return new Date(booking.checkOut || booking.checkOutAt || "").getTime();
}

// GET /bookings/owner/bookings only exposes type=upcoming/active/past — there
// is no endpoint that returns the owner's complete, unbucketed booking list.
// A client-side lifecycle re-check (comparing now against CheckInDateTime/
// CheckOutDateTime) can only ever REMOVE a booking from the one bucket it was
// fetched from; it can never move it to the bucket it actually belongs in,
// because that other bucket's data was never fetched on this page. A booking
// the backend mis-bucketed (e.g. an already-checked-out booking still
// returned under type=upcoming) would therefore vanish from the UI entirely
// instead of appearing on the correct page — hiding valid backend data rather
// than fixing its classification. So each page renders exactly what its own
// `type=` endpoint returns, with no client-side re-filtering. If a booking is
// missing from a page or showing on the wrong one, that is a backend
// classification bug (see ownerBookingsService.ts module docs) and cannot be
// corrected from the frontend without an endpoint that returns all bookings.
export async function getActiveOwnerBookingCards(): Promise<ActiveBookingCard[]> {
  const [bookings, propertiesById] = await Promise.all([
    getOwnerBookingsByType("active"),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapOwnerBookingToActiveCard(booking, propertiesById.get(booking.propertyId)));
}

// The API has no free-text status message field, so this is derived from
// completedAt (the only real signal available) instead of being invented;
// falls back to the date range when completedAt is missing.
function resolvePastStatusNote(booking: OwnerBooking): string {
  if (booking.completedAt) {
    const completedDate = new Date(booking.completedAt);
    if (!Number.isNaN(completedDate.getTime())) {
      const formatted = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(completedDate);
      return `Checked out ${formatted}`;
    }
  }
  return formatDateRange(booking.checkIn, booking.checkOut);
}

export function mapOwnerBookingToPastCard(booking: OwnerBooking, property?: OwnerProperty): PastBookingCard {
  return {
    id: booking.id,
    propertyName: resolvePropertyName(property),
    propertyInfo: resolvePropertyLocation(property),
    image: resolvePropertyImage(property),
    hostName: resolveGuestName(booking),
    hostAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    statusNote: resolvePastStatusNote(booking),
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
  };
}

// Same reasoning as getActiveOwnerBookingCards above, applied to the Past
// bucket: rendered exactly as returned by type=past, no client-side re-filter.
export async function getPastOwnerBookingCards(): Promise<PastBookingCard[]> {
  const [bookings, propertiesById] = await Promise.all([
    getOwnerBookingsByType("past"),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapOwnerBookingToPastCard(booking, propertiesById.get(booking.propertyId)));
}

// GET /bookings/owner/bookings?type=upcoming — not documented in the
// backend's own OpenAPI spec (only "active"/"past" are), but confirmed via
// Postman and the browser Network tab to return valid data. Same reasoning as
// Active/Past above: rendered exactly as returned, no client-side re-filter.
export function mapOwnerBookingToUpcomingCard(booking: OwnerBooking, property?: OwnerProperty): UpcomingRenterCard {
  return {
    id: booking.id,
    propertyName: resolvePropertyName(property),
    propertyInfo: resolvePropertyLocation(property),
    image: resolvePropertyImage(property),
    guestName: resolveGuestName(booking),
    guestAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    meta: `${pluralize(booking.numberOfGuests, "guest")} · ${pluralize(booking.numberOfNights, "night")}`,
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
  };
}

export async function getUpcomingOwnerBookingCards(): Promise<UpcomingRenterCard[]> {
  const [bookings, propertiesById] = await Promise.all([
    getOwnerBookingsByType("upcoming"),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapOwnerBookingToUpcomingCard(booking, propertiesById.get(booking.propertyId)));
}

async function getOwnerBookingById(
  type: string,
  id: string
): Promise<{ booking: OwnerBooking; property?: OwnerProperty } | null> {
  const [bookings, propertiesById] = await Promise.all([
    getOwnerBookingsByType(type),
    getOwnerPropertiesById(),
  ]);
  const booking = bookings.find((b) => b.id === id);
  if (!booking) return null;
  return { booking, property: propertiesById.get(booking.propertyId) };
}

function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

function resolvePropertyImages(property?: OwnerProperty): string[] {
  const images = getPropertyImages(property);
  return images.length > 0 ? images : [FALLBACK_PROPERTY_IMAGE];
}

// Bedrooms/bathrooms/max guests/property type only exist on the owner's own
// property list, so quick facts stay empty unless the booking's propertyId
// matched one of the owner's properties (same rule as the renters/booking
// property mapping elsewhere in this app).
function resolveQuickFacts(property?: OwnerProperty): { label: string }[] {
  if (!property) return [];
  const facts: { label: string }[] = [];
  if (property.propertyType) facts.push({ label: capitalize(property.propertyType) });
  if (property.bedrooms !== undefined) facts.push({ label: `${property.bedrooms} Beds` });
  if (property.bathrooms !== undefined) facts.push({ label: `${property.bathrooms} Baths` });
  if (property.maxGuests !== undefined) facts.push({ label: `${property.maxGuests} Guests` });
  return facts;
}

function formatDetailDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : formatDate(date);
}

// Check-in date + 1 day, matching the app's "released 24h after check-in"
// payout-timing policy — a mechanical derivation of the real check-in date,
// never an invented one.
function resolvePayoutExpectedDate(checkIn: string): string {
  const date = new Date(checkIn);
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() + 1);
  return formatDate(date);
}

// No time-of-day, guest rating, or repeat-stays count exists on the
// booking/renter contract, so checkIn/checkOut show date only, and
// guest.rating/showRateGuest are left undefined (ActiveBookingGuest and
// ActiveBookingDetailActions already hide those segments when absent)
// instead of inventing a time, score, or flag.
export function mapOwnerBookingToActiveDetail(booking: OwnerBooking, property?: OwnerProperty): ActiveBookingDetail {
  return {
    id: booking.id,
    images: resolvePropertyImages(property),
    badgeLabel: "Checked In",
    propertyName: resolvePropertyName(property),
    location: resolvePropertyLocation(property),
    quickFacts: resolveQuickFacts(property),
    guest: {
      name: resolveGuestName(booking),
      avatarUrl: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
      rating: undefined,
      statusNote: resolveStatusNote(booking),
    },
    orderNo: `SHLY-${booking.id.slice(0, 8).toUpperCase()}`,
    checkIn: formatDetailDate(booking.checkIn),
    checkOut: formatDetailDate(booking.checkOut),
    guestsBreakdown: pluralize(booking.numberOfGuests, "guest"),
    payout: booking.ownerPayout,
    showRateGuest: undefined,
  };
}

export async function getActiveOwnerBookingDetail(id: string): Promise<ActiveBookingDetail | null> {
  const result = await getOwnerBookingById("active", id);
  if (!result) return null;
  return mapOwnerBookingToActiveDetail(result.booking, result.property);
}

// No repeat-stays count, post-checkout checklist, or guest rating exists on
// the booking/renter contract — staysCount/guestRating/starsEarned/
// showRateGuest are left undefined (the guest/actions components already
// hide those segments when absent) and the checklist is left empty rather
// than inventing items.
export function mapOwnerBookingToPastDetail(booking: OwnerBooking, property?: OwnerProperty): PastBookingDetail {
  return {
    id: booking.id,
    images: resolvePropertyImages(property),
    badgeLabel: "Done",
    propertyName: resolvePropertyName(property),
    location: resolvePropertyLocation(property),
    quickFacts: resolveQuickFacts(property),
    guest: {
      name: resolveGuestName(booking),
      statusNote: resolvePastStatusNote(booking),
      staysCount: undefined,
    },
    orderNo: `SHLY-${booking.id.slice(0, 8).toUpperCase()}`,
    checkIn: formatDetailDate(booking.checkIn),
    checkOut: formatDetailDate(booking.checkOut),
    guestsBreakdown: pluralize(booking.numberOfGuests, "guest"),
    payout: booking.ownerPayout,
    checklistNote: "Checklist details aren't available yet.",
    checklist: [],
    guestRating: undefined,
    starsEarned: undefined,
    showRateGuest: undefined,
  };
}

export async function getPastOwnerBookingDetail(id: string): Promise<PastBookingDetail | null> {
  const result = await getOwnerBookingById("past", id);
  if (!result) return null;
  return mapOwnerBookingToPastDetail(result.booking, result.property);
}

// Same facts as resolveQuickFacts above, but UpcomingRenterBookingDetail's
// quickFacts is typed as DetailQuickFact[] (requires an `icon` per entry) —
// mirrors the identical helper already used by ownerRentersService.ts for
// this exact shape.
function resolveQuickFactsWithIcon(property?: OwnerProperty): DetailQuickFact[] {
  if (!property) return [];
  const facts: DetailQuickFact[] = [];
  if (property.propertyType) facts.push({ icon: "villa", label: capitalize(property.propertyType) });
  if (property.bedrooms !== undefined) facts.push({ icon: "beds", label: `${property.bedrooms} Beds` });
  if (property.bathrooms !== undefined) facts.push({ icon: "baths", label: `${property.bathrooms} Baths` });
  if (property.maxGuests !== undefined) facts.push({ icon: "guests", label: `${property.maxGuests} Guests` });
  return facts;
}

// No email/phone exists on this endpoint's renter object (OwnerBookingRenter
// only carries id/firstName/lastName/avatarUrl) — left blank rather than
// invented; BookingDetailGuest already hides that line when both are empty.
export function mapOwnerBookingToUpcomingDetail(
  booking: OwnerBooking,
  property?: OwnerProperty
): UpcomingRenterBookingDetail {
  return {
    id: booking.id,
    images: resolvePropertyImages(property),
    propertyName: resolvePropertyName(property),
    location: resolvePropertyLocation(property),
    quickFacts: resolveQuickFactsWithIcon(property),
    guestName: resolveGuestName(booking),
    guestAvatarUrl: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    guestEmail: "",
    guestPhone: "",
    orderNo: `SHLY-${booking.id.slice(0, 8).toUpperCase()}`,
    checkIn: formatDetailDate(booking.checkIn),
    checkOut: formatDetailDate(booking.checkOut),
    guestsBreakdown: pluralize(booking.numberOfGuests, "guest"),
    payout: booking.ownerPayout,
    totalCharged: booking.totalCharged,
  };
}

export async function getUpcomingOwnerBookingDetail(id: string): Promise<UpcomingRenterBookingDetail | null> {
  const result = await getOwnerBookingById("upcoming", id);
  if (!result) return null;
  return mapOwnerBookingToUpcomingDetail(result.booking, result.property);
}

export async function getPendingApprovalBookings(): Promise<OwnerBooking[]> {
  const res = await apiFetch<GetOwnerBookingsResponse>("/bookings/pending-approval", {
    method: "GET",
  });
  // Same normalization as getOwnerBookingsByType above — this hits a
  // different endpoint but returns the same raw OwnerBooking entity shape.
  return Array.isArray(res.data) ? res.data.map(normalizeOwnerBookingMoney) : [];
}

export async function approveOwnerBooking(bookingId: string): Promise<void> {
  await apiFetch(`/bookings/${encodeURIComponent(bookingId)}/approve`, { method: "POST" });
}

export async function rejectOwnerBooking(bookingId: string): Promise<void> {
  await apiFetch(`/bookings/${encodeURIComponent(bookingId)}/reject`, { method: "POST" });
}

// No guest rating, repeat-stays count, or AI risk-insight field exists on the
// booking/renter contract, so rating/stays/aiInsight are left undefined
// (PendingRequestCard/RequesterInfo already hide those segments when absent)
// instead of inventing a score or note.
export function mapOwnerBookingToPendingRequest(booking: OwnerBooking, property?: OwnerProperty): PendingRequest {
  return {
    id: booking.id,
    guestName: resolveGuestName(booking),
    guestAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    rating: undefined,
    propertyName: resolvePropertyName(property),
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
    stays: undefined,
  };
}

export async function getPendingOwnerRequestCards(): Promise<PendingRequest[]> {
  const [bookings, propertiesById] = await Promise.all([
    getPendingApprovalBookings(),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapOwnerBookingToPendingRequest(booking, propertiesById.get(booking.propertyId)));
}

// A request notification is created the moment a booking enters
// pending-approval, but the booking doesn't stay there: by the time an
// older notification is opened, the owner (or an auto-expiry) may already
// have moved it to approved/declined/active/past. Looking it up in only
// the pending-approval bucket — confirmed live to return solely
// PENDING_OWNER_APPROVAL bookings, unlike "approved"/"declined" which mix
// statuses — made every one of those since-resolved bookings resolve to
// null, and the page had no way to distinguish that from a truly
// non-existent booking. Checking every bucket the owner's bookings are
// split across (the same ones already confirmed for the Requests/Bookings
// tabs) keeps this resolvable for the booking's entire lifecycle, in this
// one place, instead of the page guessing which bucket to call.
async function getOwnerBookingByIdAnyStatus(
  id: string
): Promise<{ booking: OwnerBooking; property?: OwnerProperty } | null> {
  const [pending, active, past, approved, declined, propertiesById] = await Promise.all([
    getPendingApprovalBookings(),
    getOwnerBookingsByType("active"),
    getOwnerBookingsByType("past"),
    getOwnerBookingsByType("approved"),
    getOwnerBookingsByType("declined"),
    getOwnerPropertiesById(),
  ]);
  const booking = [pending, active, past, approved, declined].flat().find((b) => b.id === id);
  if (!booking) return null;
  return { booking, property: propertiesById.get(booking.propertyId) };
}

// staysCount/reviewCount/idVerified/childrenAges/hostReview have no equivalent
// on the booking/renter contract, so they're left undefined/false (the page
// already omits those sections when absent) rather than inventing content —
// guestNote maps to the real `specialRequests` field instead of being blank.
// rating/staysCount/reviewCount/idVerified are enriched separately by the
// renter-profile page itself (GET /users/:id + reviews), not invented here.
export function mapOwnerBookingToRequestDetail(booking: OwnerBooking, property?: OwnerProperty): RequestDetail {
  return {
    id: booking.id,
    renterId: resolveRenterId(booking),
    guestName: resolveGuestName(booking),
    guestAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    rating: undefined,
    staysCount: undefined,
    reviewCount: undefined,
    idVerified: false,
    propertyName: resolvePropertyName(property),
    location: resolvePropertyLocation(property),
    images: resolvePropertyImages(property),
    status: booking.status,
    checkIn: formatDetailDate(booking.checkIn),
    checkOut: formatDetailDate(booking.checkOut),
    checkInDate: booking.checkIn,
    checkOutDate: booking.checkOut,
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsBreakdown: pluralize(booking.numberOfGuests, "guest"),
    numberOfGuests: booking.numberOfGuests,
    childrenAges: undefined,
    orderNo: `SHLY-${booking.id.slice(0, 8).toUpperCase()}`,
    propertyId: booking.propertyId,
    nights: booking.numberOfNights,
    totalCharged: booking.totalCharged,
    payout: booking.ownerPayout,
    payoutExpectedDate: resolvePayoutExpectedDate(booking.checkIn),
    guestNote: booking.specialRequests || undefined,
    hostReview: undefined,
  };
}

export async function getOwnerRequestDetail(id: string): Promise<RequestDetail | null> {
  const result = await getOwnerBookingByIdAnyStatus(id);
  if (!result) return null;
  return mapOwnerBookingToRequestDetail(result.booking, result.property);
}

// Reuses the same generic type-based endpoint already confirmed for
// "active"/"past" — "approved" is the equivalent bucket for bookings that
// have gone through POST /bookings/:id/approve.
//
// CheckInDateTime/CheckOutDateTime only, per the booking business contract —
// never `checkedInAt`/`completedAt` (informational metadata only). A booking
// whose checkout time has passed is "Done" regardless of whether the
// backend has separately flipped a COMPLETED-style status/timestamp yet.
function resolveApprovedStatusBadge(
  booking: OwnerBooking,
  now: number = Date.now()
): ApprovedRequest["statusBadge"] {
  const checkIn = getCheckInDateTime(booking);
  const checkOut = getCheckOutDateTime(booking);
  if (!Number.isNaN(checkOut) && now >= checkOut) return "Done";
  if (!Number.isNaN(checkIn) && checkIn <= now) return "Active";
  return "Upcoming";
}

// Reuses the same statusNote phrasing already established for the
// Active/Past owner booking cards instead of writing new copy per badge.
function resolveApprovedStatusNote(booking: OwnerBooking, badge: ApprovedRequest["statusBadge"]): string {
  if (badge === "Active") return resolveStatusNote(booking);
  if (badge === "Done") return resolvePastStatusNote(booking);
  return booking.paymentStatus?.toLowerCase() === "paid" ? "Paid" : "Pays on check-in";
}

export function mapOwnerBookingToApprovedRequest(booking: OwnerBooking, property?: OwnerProperty): ApprovedRequest {
  const statusBadge = resolveApprovedStatusBadge(booking);
  return {
    id: booking.id,
    guestName: resolveGuestName(booking),
    guestAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    rating: undefined,
    propertyName: resolvePropertyName(property),
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
    statusNote: resolveApprovedStatusNote(booking, statusBadge),
    statusBadge,
  };
}

// GET /bookings/owner/bookings?type=approved (the Active/Past/Upcoming
// endpoint) was confirmed live to NOT filter server-side, which is why that
// sibling endpoint's cards re-check booking.status client-side. This is a
// different, dedicated Requests-tab endpoint — confirmed live to already
// return exactly the requested type's bookings (?type=approved comes back
// with status "APPROVED", not the old endpoint's mixed CONFIRMED/CANCELLED
// bag) — so no extra client-side status filter is applied on top of it.
export async function getApprovedOwnerRequestCards(): Promise<ApprovedRequest[]> {
  const [bookings, propertiesById] = await Promise.all([
    getOwnerRequestsByType("approved"),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapOwnerBookingToApprovedRequest(booking, propertiesById.get(booking.propertyId)));
}

// `specialRequests` is the guest's own note, not the owner's decline reason,
// so it's never reused here; there's no dedicated decline-reason field on
// the booking contract, so `reason` is left undefined (DeclinedRequestCard
// already hides that section when absent) instead of inventing one.
export function mapOwnerBookingToDeclinedRequest(booking: OwnerBooking, property?: OwnerProperty): DeclinedRequest {
  return {
    id: booking.id,
    guestName: resolveGuestName(booking),
    guestAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    rating: undefined,
    propertyName: resolvePropertyName(property),
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
    reason: undefined,
  };
}

export async function getDeclinedOwnerRequestCards(): Promise<DeclinedRequest[]> {
  const [bookings, propertiesById] = await Promise.all([
    getOwnerRequestsByType("declined"),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapOwnerBookingToDeclinedRequest(booking, propertiesById.get(booking.propertyId)));
}

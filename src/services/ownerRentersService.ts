import { apiFetch } from "@/src/lib/api/client";
import { getMyProperties } from "@/src/services/ownerPropertyService";
import type { OwnerProperty } from "@/src/types/ownerProperty";
import type {
  DetailQuickFact,
  GetOwnerRentersResponse,
  OwnerRentersData,
  RenterBooking,
  RenterBookingProperty,
  UpcomingRenterBookingDetail,
  UpcomingRenterCard,
} from "@/src/types/ownerRenters";

const FALLBACK_PROPERTY_IMAGE = "/images/property.png";
const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

// Only this status represents an upcoming reservation. upcoming_renters can
// still contain cancelled/checked-in/completed/expired bookings, which must
// never render on the Upcoming tab.
const UPCOMING_BOOKING_STATUS = "CONFIRMED";

export async function getOwnerRenters(): Promise<OwnerRentersData> {
  const res = await apiFetch<GetOwnerRentersResponse>("/properties/mine/renters", {
    method: "GET",
  });
  return res.data;
}

function isUpcomingBooking(booking: RenterBooking): boolean {
  return String(booking.status).toUpperCase() === UPCOMING_BOOKING_STATUS;
}

function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

function resolveGuestName(booking: RenterBooking): string {
  return [booking.renter?.firstName, booking.renter?.lastName].filter(Boolean).join(" ").trim() || "Renter";
}

// The renters endpoint's nested `property` object isn't part of the
// confirmed contract, so it's only a fallback — the owner's own property
// list (GET /properties/mine, already confirmed live) is the reliable
// source whenever the booking's property id matches one of theirs.
function resolvePropertyName(property: RenterBookingProperty | undefined, ownerProperty?: OwnerProperty): string {
  return ownerProperty?.title || property?.title || property?.name || "Property";
}

function resolvePropertyLocation(property: RenterBookingProperty | undefined, ownerProperty?: OwnerProperty): string {
  return (
    [ownerProperty?.city, ownerProperty?.governorate].filter(Boolean).join(", ") ||
    [property?.city, property?.governorate].filter(Boolean).join(", ") ||
    property?.addressLine1 ||
    ""
  );
}

function resolvePropertyImage(property: RenterBookingProperty | undefined, ownerProperty?: OwnerProperty): string {
  return (
    ownerProperty?.coverImageUrl ||
    ownerProperty?.images?.[0] ||
    property?.coverImageUrl ||
    property?.images?.[0] ||
    property?.image ||
    FALLBACK_PROPERTY_IMAGE
  );
}

// Bedrooms/bathrooms/max guests/property type only exist on the owner's own
// property list, never on the renters payload — so quick facts stay empty
// unless the booking's property id matched one of the owner's properties.
function resolveQuickFacts(ownerProperty: OwnerProperty | undefined): DetailQuickFact[] {
  if (!ownerProperty) return [];
  const facts: DetailQuickFact[] = [];
  if (ownerProperty.propertyType) facts.push({ icon: "villa", label: capitalize(ownerProperty.propertyType) });
  if (ownerProperty.bedrooms !== undefined) facts.push({ icon: "beds", label: `${ownerProperty.bedrooms} Beds` });
  if (ownerProperty.bathrooms !== undefined) facts.push({ icon: "baths", label: `${ownerProperty.bathrooms} Baths` });
  if (ownerProperty.maxGuests !== undefined) facts.push({ icon: "guests", label: `${ownerProperty.maxGuests} Guests` });
  return facts;
}

function formatDateRange(checkIn: string, checkOut: string): string {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return [checkIn, checkOut].filter(Boolean).join(" - ");
  }

  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(start);
  if (checkIn === checkOut) return `${weekday} ${start.getDate()}`;

  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) return `${weekday} ${start.getDate()}-${end.getDate()}`;

  const endLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(end);
  return `${weekday} ${start.getDate()} - ${endLabel}`;
}

// Prefers the full check-in/check-out datetime (renders a time alongside the
// date); falls back to the date-only field if the datetime is missing/invalid.
function formatDateTime(dateTime: string | undefined, dateOnly: string): string {
  const source = dateTime || dateOnly;
  if (!source) return "";
  const date = new Date(source);
  if (Number.isNaN(date.getTime())) return source;

  const datePart = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
  if (!dateTime) return datePart;

  const timePart = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
  return `${datePart} · ${timePart}`;
}

async function getOwnerPropertiesById(): Promise<Map<string, OwnerProperty>> {
  const properties = await getMyProperties().catch(() => [] as OwnerProperty[]);
  return new Map(properties.map((p) => [p.id, p]));
}

function findOwnerProperty(
  booking: RenterBooking,
  propertiesById: Map<string, OwnerProperty>
): OwnerProperty | undefined {
  const propertyId = booking.property?.id;
  return propertyId ? propertiesById.get(propertyId) : undefined;
}

export function mapRenterBookingToCard(booking: RenterBooking, ownerProperty?: OwnerProperty): UpcomingRenterCard {
  const { property } = booking;

  return {
    id: booking.id,
    propertyName: resolvePropertyName(property, ownerProperty),
    propertyInfo: resolvePropertyLocation(property, ownerProperty),
    image: resolvePropertyImage(property, ownerProperty),
    guestName: resolveGuestName(booking),
    guestAvatar: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    meta: `${pluralize(booking.numberOfGuests, "guest")} · ${pluralize(booking.numberOfNights, "night")}`,
    dateRange: formatDateRange(booking.checkIn, booking.checkOut),
    guestsInfo: pluralize(booking.numberOfGuests, "guest"),
    price: booking.totalCharged,
  };
}

export function mapRenterBookingToDetail(
  booking: RenterBooking,
  ownerProperty?: OwnerProperty
): UpcomingRenterBookingDetail {
  const { property } = booking;

  return {
    id: booking.id,
    images: [resolvePropertyImage(property, ownerProperty)],
    propertyName: resolvePropertyName(property, ownerProperty),
    location: resolvePropertyLocation(property, ownerProperty),
    quickFacts: resolveQuickFacts(ownerProperty),
    guestName: resolveGuestName(booking),
    guestAvatarUrl: booking.renter?.avatarUrl || DEFAULT_AVATAR_URL,
    guestEmail: booking.renter?.email || "",
    guestPhone: booking.renter?.phone || "",
    orderNo: booking.id,
    checkIn: formatDateTime(booking.checkInAt, booking.checkIn),
    checkOut: formatDateTime(booking.checkOutAt, booking.checkOut),
    guestsBreakdown: pluralize(booking.numberOfGuests, "guest"),
    payout: booking.ownerPayout,
    totalCharged: booking.totalCharged,
  };
}

async function getUpcomingRenterBookings(): Promise<RenterBooking[]> {
  const data = await getOwnerRenters();
  const bookings = Array.isArray(data?.upcoming_renters) ? data.upcoming_renters : [];
  return bookings.filter(isUpcomingBooking);
}

export async function getUpcomingRenterCards(): Promise<UpcomingRenterCard[]> {
  const [bookings, propertiesById] = await Promise.all([
    getUpcomingRenterBookings(),
    getOwnerPropertiesById(),
  ]);
  return bookings.map((booking) => mapRenterBookingToCard(booking, findOwnerProperty(booking, propertiesById)));
}

export async function getUpcomingRenterBookingDetail(
  id: string
): Promise<UpcomingRenterBookingDetail | null> {
  const [bookings, propertiesById] = await Promise.all([
    getUpcomingRenterBookings(),
    getOwnerPropertiesById(),
  ]);
  const booking = bookings.find((b) => b.id === id);
  if (!booking) return null;
  return mapRenterBookingToDetail(booking, findOwnerProperty(booking, propertiesById));
}

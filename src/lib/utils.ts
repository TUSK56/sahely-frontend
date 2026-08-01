import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// A property's `images` array entry is either a plain URL string (older/mock
// data, and every already-normalized `Property.images` value in this app) or
// the real, confirmed-live backend shape `{ id, url, is_cover, sort_order }`.
// Extracts the actual URL either way; returns null for anything that isn't a
// real image (missing/blank url, wrong type entirely).
interface RawPropertyImageObject {
  url?: unknown;
  is_cover?: unknown;
  isCover?: unknown;
  sort_order?: unknown;
  sortOrder?: unknown;
}

function toImageUrl(entry: unknown): string | null {
  if (typeof entry === "string") {
    return entry.trim().length > 0 ? entry : null;
  }
  if (entry && typeof entry === "object") {
    const url = (entry as RawPropertyImageObject).url;
    return typeof url === "string" && url.trim().length > 0 ? url : null;
  }
  return null;
}

function isCoverEntry(entry: unknown): boolean {
  if (!entry || typeof entry !== "object") return false;
  const e = entry as RawPropertyImageObject;
  return e.is_cover === true || e.isCover === true;
}

function sortOrderOf(entry: unknown): number {
  if (!entry || typeof entry !== "object") return 0;
  const e = entry as RawPropertyImageObject;
  const n = Number(e.sort_order ?? e.sortOrder);
  return Number.isFinite(n) ? n : 0;
}

// Single shared filter for "is this a real, renderable image URL" — reused
// by every property/booking image list builder instead of each one
// re-deriving its own truthiness check. Backends have been observed
// returning `null`/`undefined`/`""` entries inside otherwise-valid image
// arrays (a property with a deleted photo, a cover field that was cleared),
// and both <img> and next/image's <Image> require a non-empty src — next/image
// throws ("Image is missing required 'src' property") instead of silently
// degrading, so any array feeding it must be filtered before it ever reaches
// the component, not just checked for existence. Accepts plain URL strings
// (every already-normalized `images: string[]` value in this app, e.g. what
// BookingGallery/PropertyGallery receive) as well as raw `{ url, ... }`
// objects, so it's safe to call on either shape.
export function filterValidImageUrls(images: unknown[]): string[] {
  return images
    .map(toImageUrl)
    .filter((url): url is string => url !== null);
}

interface PropertyImageSource {
  coverImageUrl?: unknown;
  coverImage?: unknown;
  imageUrl?: unknown;
  image?: unknown;
  images?: unknown;
}

/**
 * Single canonical priority for "what images represent this property,
 * ordered best-first" — the explicit cover image (checked under every field
 * name backends have actually used for it: a top-level coverImageUrl,
 * coverImage, imageUrl, or image field, or an `images[]` entry itself
 * flagged `is_cover: true`) wins, then the rest of the gallery array in
 * `sort_order`. Every property-image mapper in this app (renter/broker home
 * cards, the property details normalizer, owner dashboard/properties/
 * portfolio/bookings) used to independently guess at this priority — several
 * disagreed with each other (some checked the cover field only, some the
 * array only, some checked both but in the opposite order), and ALL of them
 * assumed `images` entries were plain URL strings, when the confirmed real
 * backend shape is `{ id, url, is_cover, sort_order }` objects — so the same
 * property could render with an image on one page and blank (or a broken
 * `[object Object]` src) on another. This is the one place that decision is
 * made now. Callers still choose their own final placeholder when the
 * result is empty — that's a presentational choice, not a normalization one.
 */
export function getPropertyImages(source: PropertyImageSource | null | undefined): string[] {
  if (!source) return [];
  const imageEntries = Array.isArray(source.images) ? source.images : [];
  const orderedEntries = [...imageEntries].sort((a, b) => {
    const coverDiff = Number(isCoverEntry(b)) - Number(isCoverEntry(a));
    return coverDiff !== 0 ? coverDiff : sortOrderOf(a) - sortOrderOf(b);
  });

  const candidates: unknown[] = [
    source.coverImageUrl,
    source.coverImage,
    source.imageUrl,
    source.image,
    ...orderedEntries,
  ];
  return Array.from(new Set(filterValidImageUrls(candidates)));
}

export function formatCurrency(amount: number, currency = "EGP"): string {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Wallet money (GET /wallets/me, its transactions, and POST /wallets/me/withdrawals)
// is stored in piastres, 1 EGP = 100 piastres — confirmed live: a 20,750.00 EGP
// booking total was rejected by wallet-pay as "need 2075000 piastres". Every raw
// amount read from those endpoints must go through this before display or arithmetic
// so the whole app treats wallet money in one consistent unit (EGP main units).
export function piastresToEgp(piastres: number): number {
  return piastres / 100;
}

// Confirmed live: wallet-pay/withdrawal reject an under-funded request with a
// piastres-denominated message (e.g. "need 2075000 piastres, have 500000") —
// this is the one signal available to tell "insufficient balance" apart from
// every other failure reason (validation, network, auth), which carry no such
// marker.
export function isInsufficientBalanceError(message: string): boolean {
  return /piastres/i.test(message);
}

// The one place a backend money-related error message is allowed to be rewritten
// before display: some of this backend's validation messages (wallet-pay,
// withdrawals) state amounts in piastres, which must never reach the UI per the
// EGP-only display rule. Every other failure reason (validation, network, auth)
// is shown verbatim.
export function sanitizeMoneyErrorMessage(message: string): string {
  if (isInsufficientBalanceError(message)) {
    return "Insufficient wallet balance. Please add funds to your wallet and try again.";
  }
  return message;
}

const SOCIAL_URL_PREFIX = {
  instagram: "https://instagram.com/",
  tiktok: "https://tiktok.com/@",
  facebook: "https://facebook.com/",
} as const;

export type SocialPlatform = keyof typeof SOCIAL_URL_PREFIX;

// The backend's profile-update DTO requires instagram_url/tiktok_url/facebook_url
// to be well-formed URLs and rejects a bare handle like "myhandle" with a
// validation error. Rather than surface that error, normalize whatever the user
// typed (a handle, an "@handle", or an already-full URL) into a real URL before
// it's ever sent — the one place this happens, reused by every Edit Bio page.
export function normalizeSocialUrl(value: string, platform: SocialPlatform): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "");
  return `${SOCIAL_URL_PREFIX[platform]}${handle}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

// Every percentage change in the app was previously rendered as a bare
// `{value}%` template literal with a hardcoded sign/color — fine while the
// number was always a positive mock, but wrong once real data can go
// negative. This is the one place that decides the displayed sign so a
// negative change never gets shown with an implied "+".
export function formatSignedPercent(value: number, decimals = 1): string {
  const rounded = Number(value.toFixed(decimals));
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}%`;
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

// Single shared formatter for a property's real checkInTime/checkOutTime
// ("HH:MM:SS", 24h) — every booking screen that displays a check-in/out time
// must go through this instead of formatting its own or hardcoding one.
export function formatPropertyTime(time?: string): string {
  if (!time) return "—";
  const [hoursStr, minutesStr] = time.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return "—";
  return new Date(0, 0, 0, hours, minutes).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// `date.toISOString().split("T")[0]` converts through UTC first, which shifts
// a local-midnight `Date` (as produced by every calendar picker in this app)
// onto the previous calendar day for any positive-UTC-offset timezone (e.g.
// Egypt) — this reads the local year/month/day directly instead, so the
// string always matches the date the user actually selected. The single
// shared conversion for every booking-related check_in/check_out payload.
export function toDateOnlyString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTime(seconds: number): string {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function getDistanceInKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const EARTH_RADIUS_KM = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
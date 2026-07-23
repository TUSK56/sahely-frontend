import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Single shared filter for "is this a real, renderable image URL" — reused
// by every property/booking image list builder instead of each one
// re-deriving its own truthiness check. Backends have been observed
// returning `null`/`undefined`/`""` entries inside otherwise-valid image
// arrays (a property with a deleted photo, a cover field that was cleared),
// and both <img> and next/image's <Image> require a non-empty src — next/image
// throws ("Image is missing required 'src' property") instead of silently
// degrading, so any array feeding it must be filtered before it ever reaches
// the component, not just checked for existence.
export function filterValidImageUrls(images: unknown[]): string[] {
  return images.filter(
    (img): img is string => typeof img === "string" && img.trim().length > 0
  );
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
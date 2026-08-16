import { apiFetch } from "./client";
import { piastresToEgp } from "@/src/lib/utils";

type ApiEnvelope<T> = { data?: T; success?: boolean } | T;
type RecordValue = Record<string, unknown>;

function dataOf<T>(response: ApiEnvelope<T>): T {
  return (response && typeof response === "object" && "data" in response
    ? (response as { data?: T }).data
    : response) as T;
}

function record(value: unknown): RecordValue {
  return value && typeof value === "object" ? (value as RecordValue) : {};
}

function numberOf(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

// Single source of truth for a money field that may come back under either
// name: a "..._piastres" integer sibling (needs conversion) or the plain,
// already-EGP field. Reading the piastres candidate through numberOf() alone
// (as this file previously did) silently displayed a value 100x too large
// whenever the backend only populated the piastres field.
function moneyOf(piastresValue: unknown, ...egpFallbacks: unknown[]): number {
  if (piastresValue !== undefined && piastresValue !== null) {
    return piastresToEgp(numberOf(piastresValue));
  }
  for (const fallback of egpFallbacks) {
    if (fallback !== undefined && fallback !== null) return numberOf(fallback);
  }
  return 0;
}

function textOf(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export interface BrokerProfile {
  companyName: string;
  bio: string;
  displayName: string;
  email: string;
  avatarUrl: string;
}

export interface BrokerProperty {
  id: string;
  title: string;
  ownerName: string;
  image: string;
  status: "live" | "pending" | "issue" | "cancelled";
  bookings: number;
  commission: number;
  currency: string;
  statusNote: string;
  location: string;
  pricePerNight: number;
  rating: number;
  bedrooms: number;
  amenities: string[];
}

export interface BrokerCommission {
  id: string;
  propertyName: string;
  amount: number;
  currency: string;
  status: string | null;
  date: string;
}

export interface BrokerTier {
  name: string;
  ratePercent: number;
  avgCommission: number;
  currency: string;
  nextTierEta: string;
  progressPercent: number;
  progressCaption: string;
}

export interface BrokerCheckIn {
  id: string;
  propertyName: string;
  image: string;
  guestName: string;
  date: string;
  // Optional: only set when the raw booking carries a check-out date
  // alongside check-in — never fabricated when absent.
  checkOutDate?: string;
  profit: number;
  currency: string;
  status: string;
}

export interface BrokerDashboard {
  totalEarned: number;
  liveProperties: number;
  propertiesNeedingAttention: number;
  upcomingCheckIns: BrokerCheckIn[];
}

export interface BrokerPerk {
  id: string;
  title: string;
  description: string;
  redeemable: boolean;
}

export interface BrokerReferral {
  code: string;
  // Empty until an admin approves the broker — never build this from `code`
  // client-side (see generateBrokerReferralLink below), the backend omits it
  // deliberately while unapproved.
  link: string;
  isApproved: boolean;
  message: string | null;
}

export interface BrokerReferralStats {
  referredOwnersCount: number;
  approvedPropertiesCount: number;
  totalCommissionsEarnedEgp: number;
}

export function mapBrokerProfile(value: unknown): BrokerProfile {
  const item = record(value);
  return {
    companyName: textOf(item.company_name ?? item.companyName),
    bio: textOf(item.bio ?? item.about_you ?? item.aboutYou),
    displayName: textOf(item.display_name ?? item.displayName ?? item.name ?? item.company_name),
    email: textOf(item.email),
    avatarUrl: textOf(item.avatar_url ?? item.avatarUrl),
  };
}

function mapStatus(value: unknown): BrokerProperty["status"] {
  const status = textOf(value).toLowerCase();
  if (status.includes("live") || status === "active" || status === "approved") return "live";
  if (status.includes("issue") || status.includes("reject")) return "issue";
  if (status.includes("cancel") || status.includes("withdraw")) return "cancelled";
  return "pending";
}

export function mapBrokerProperty(value: unknown): BrokerProperty {
  const item = record(value);
  const property = record(item.property);
  const owner = record(item.owner ?? property.owner);
  const rawAmenities = property.amenities ?? item.amenities;
  return {
    id: textOf(item.id ?? item.property_id ?? property.id),
    title: textOf(item.title ?? item.name ?? property.title ?? property.name, "Untitled property"),
    ownerName: textOf(item.owner_name ?? item.ownerName ?? owner.full_name ?? owner.name),
    image: textOf(item.image ?? item.image_url ?? item.cover_image ?? property.image ?? property.image_url),
    status: mapStatus(item.status ?? item.listing_status ?? property.status),
    bookings: numberOf(item.bookings ?? item.booking_count ?? item.total_bookings),
    commission: moneyOf(item.commission_piastres, item.commission, item.total_commission, item.earnings),
    currency: textOf(item.currency, "EGP"),
    statusNote: textOf(item.status_note ?? item.statusNote ?? item.reason),
    location: [textOf(property.city ?? item.city), textOf(property.governorate ?? item.governorate)].filter(Boolean).join(", "),
    pricePerNight: numberOf(property.nightly_rate ?? property.nightlyRate ?? property.base_price_per_night ?? item.price_per_night),
    rating: numberOf(property.average_rating ?? property.averageRating ?? item.rating),
    bedrooms: numberOf(property.bedrooms ?? item.bedrooms),
    amenities: Array.isArray(rawAmenities) ? rawAmenities.filter((entry): entry is string => typeof entry === "string") : [],
  };
}

function mapBrokerCheckIn(value: unknown): BrokerCheckIn {
  const item = record(value);
  const property = record(item.property);
  const guest = record(item.guest ?? item.renter);
  return {
    id: textOf(item.id ?? item.booking_id ?? item.bookingId),
    propertyName: textOf(item.property_name ?? item.propertyName ?? property.title ?? property.name, "Property"),
    image: textOf(item.image ?? item.image_url ?? property.image ?? property.image_url),
    guestName: textOf(item.guest_name ?? item.guestName ?? guest.full_name ?? guest.name),
    date: textOf(item.check_in ?? item.checkIn ?? item.date),
    checkOutDate: textOf(item.check_out ?? item.checkOut) || undefined,
    profit: numberOf(item.profit ?? item.commission ?? item.amount),
    currency: textOf(item.currency, "EGP"),
    status: textOf(item.status, "Soon"),
  };
}

function mapBrokerDashboard(value: unknown): BrokerDashboard {
  const item = record(value);
  const stats = record(item.stats ?? item.summary);
  const checkIns = item.upcoming_check_ins ?? item.upcomingCheckIns ?? item.upcoming_checkins;
  return {
    totalEarned: numberOf(stats.total_earned ?? stats.totalEarned ?? item.total_earned ?? item.totalEarned ?? item.earned_this_month),
    liveProperties: numberOf(stats.live_properties ?? stats.liveProperties ?? item.live_properties ?? item.liveProperties),
    propertiesNeedingAttention: numberOf(stats.properties_needing_attention ?? stats.needing_attention ?? item.properties_needing_attention ?? item.needing_attention),
    upcomingCheckIns: Array.isArray(checkIns) ? checkIns.map(mapBrokerCheckIn) : [],
  };
}

export function mapBrokerCommission(value: unknown): BrokerCommission {
  const item = record(value);
  const property = record(item.property);
  return {
    id: textOf(item.id ?? item.commission_id),
    propertyName: textOf(item.property_name ?? item.propertyName ?? property.name ?? property.title, "Commission"),
    amount: moneyOf(item.amount_piastres, item.amount, item.commission, item.value),
    currency: textOf(item.currency, "EGP"),
    status: typeof item.status === "string" ? item.status : null,
    date: textOf(item.created_at ?? item.createdAt ?? item.date, new Date().toISOString()),
  };
}

export function mapBrokerTier(value: unknown): BrokerTier {
  const item = record(value);
  return {
    name: textOf(item.name ?? item.tier_name ?? item.level, "Broker"),
    ratePercent: numberOf(item.rate_percent ?? item.commission_rate ?? item.commission_percentage),
    avgCommission: numberOf(item.avg_commission ?? item.average_commission),
    currency: textOf(item.currency, "EGP"),
    nextTierEta: textOf(item.next_tier_eta ?? item.next_tier ?? item.next_tier_label),
    progressPercent: numberOf(item.progress_percent ?? item.progress),
    progressCaption: textOf(item.progress_caption ?? item.progress_label),
  };
}

function listOf(value: unknown): unknown[] {
  const item = record(value);
  return Array.isArray(value) ? value : Array.isArray(item.items) ? item.items : Array.isArray(item.results) ? item.results : Array.isArray(item.properties) ? item.properties : Array.isArray(item.commissions) ? item.commissions : [];
}

export async function getBrokerProfile() {
  return mapBrokerProfile(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/profile")));
}
export async function updateBrokerProfile(payload: { company_name: string; bio: string }) {
  return mapBrokerProfile(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/profile", { method: "PUT", body: JSON.stringify(payload) })));
}
export async function getBrokerDashboard(): Promise<BrokerDashboard> { return mapBrokerDashboard(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/dashboard"))); }
export async function getBrokerProperties() { return listOf(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/properties"))).map(mapBrokerProperty); }
export async function getBrokerCommissions() { return listOf(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/commissions"))).map(mapBrokerCommission); }
export async function getBrokerTier() { return mapBrokerTier(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/tier"))); }
export async function getBrokerEarningWindows() { return dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/earning-windows")); }
export async function getBrokerPerks() {
  return listOf(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/perks"))).map((value) => {
    const item = record(value);
    return { id: textOf(item.id ?? item.perk_id), title: textOf(item.title ?? item.name, "Broker perk"), description: textOf(item.description), redeemable: item.redeemable !== false && item.is_redeemed !== true };
  });
}
export async function redeemStayPerk(payload: { property_id: string; check_in: string; check_out: string }) {
  return apiFetch("/broker/perks/redeem-stay", { method: "POST", body: JSON.stringify(payload) });
}
export async function generateBrokerReferralLink(): Promise<BrokerReferral> {
  const item = record(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/referral-link", { method: "POST" })));
  return {
    code: textOf(item.referral_code ?? item.code),
    // `referral_url` is the real field name; the other candidates are kept
    // only as a defensive fallback for shape drift, not because they're
    // expected. A missing/null referral_url means "not approved yet" — never
    // synthesize one from `code` here, that's exactly the hole this closes.
    link: textOf(item.referral_url ?? item.referral_link ?? item.link ?? item.url),
    isApproved: item.is_approved === true,
    message: typeof item.message === "string" ? item.message : null,
  };
}
export async function getBrokerReferralStats(): Promise<BrokerReferralStats> {
  const item = record(dataOf(await apiFetch<ApiEnvelope<unknown>>("/broker/referral-link/stats")));
  return {
    referredOwnersCount: numberOf(item.referred_owners_count),
    approvedPropertiesCount: numberOf(item.approved_properties_count),
    totalCommissionsEarnedEgp: piastresToEgp(numberOf(item.total_commissions_earned_piastres)),
  };
}
export async function getMyReferralCode() { return dataOf(await apiFetch<ApiEnvelope<unknown>>("/referrals/code")); }
export async function getMyReferrals() { return dataOf(await apiFetch<ApiEnvelope<unknown>>("/referrals/me")); }
export async function getMyReferralStats() { return dataOf(await apiFetch<ApiEnvelope<unknown>>("/referrals/stats")); }

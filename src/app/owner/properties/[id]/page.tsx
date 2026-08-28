"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Camera,
  Loader2,
} from "lucide-react";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { useOwnerCalendar } from "@/src/features/hooks/useOwnerCalendar";
import { getPhotographyStatus, requestProfessionalPhotography, type PhotographyStatus, type OwnerCalendarBooking } from "@/src/services/ownerPropertyService";
import { getPropertyImages } from "@/src/lib/utils";
import ListingVisibilityControl, {
  listingStatusBadge,
} from "../components/ListingVisibilityControl";

type CalendarDayState = "ongoing" | "upcoming" | "blocked";

interface CalendarDay {
  day: number;
  muted?: boolean;
  state?: CalendarDayState;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toDateOnlyString(year: number, month: number, day: number): string {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

// Cancelled bookings never reach this list (filtered out in useOwnerCalendar),
// so any remaining booking whose range covers a day still holds that date.
// A CONFIRMED stay that has already started is "ongoing"; anything else
// still in the future (confirmed or awaiting owner approval) is "upcoming" —
// there's no owner-manual-block concept in this endpoint's data, so the
// "blocked" state has no real trigger yet and is left unused rather than
// guessed at.
function resolveDayState(
  dateStr: string,
  todayStr: string,
  bookings: OwnerCalendarBooking[]
): CalendarDayState | undefined {
  const covering = bookings.filter((b) => b.checkIn <= dateStr && dateStr < b.checkOut);
  if (covering.length === 0) return undefined;
  const hasOngoing = covering.some((b) => b.status === "CONFIRMED" && b.checkIn <= todayStr);
  return hasOngoing ? "ongoing" : "upcoming";
}

function buildCalendarDays(
  year: number,
  month: number,
  todayStr: string,
  bookings: OwnerCalendarBooking[]
): CalendarDay[] {
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const days: CalendarDay[] = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    days.push({ day: prevMonthTotalDays - i, muted: true });
  }

  for (let day = 1; day <= totalDays; day++) {
    days.push({ day, state: resolveDayState(toDateOnlyString(year, month, day), todayStr, bookings) });
  }

  return days;
}

function ViewsChart({ values }: { values: number[] }) {
  const width = 900;
  const height = 220;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);

  const points = values.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - 20) - 10;
    return [x, y];
  });

  const linePath = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;
  const peakIndex = values.indexOf(max);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[220px]" preserveAspectRatio="none">
      <defs>
        <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C5A572" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#C5A572" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#viewsFill)" />
      <path d={linePath} fill="none" stroke="#C5A572" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === peakIndex ? 5 : 3.5}
          fill={i === peakIndex ? "#C5A572" : "#fff"}
          stroke="#C5A572"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}

export default function OwnerPropertyDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { properties, isLoading, error, patchPropertyStatus } = useOwnerProperties();

  const property = properties.find((p) => p.id === params.id);
  const heroImage = property ? getPropertyImages(property)[0] : undefined;
  const [photographyStatus, setPhotographyStatus] = useState<PhotographyStatus | null>(null);
  const [isPhotographyLoading, setIsPhotographyLoading] = useState(false);
  const [isPhotographySubmitting, setIsPhotographySubmitting] = useState(false);
  const [photographyError, setPhotographyError] = useState<string | null>(null);
  const [photographyNotes, setPhotographyNotes] = useState("");

  useEffect(() => {
    if (!property) return;
    let isCurrent = true;
    void (async () => {
      await Promise.resolve();
      if (!isCurrent) return;
      setIsPhotographyLoading(true);
      setPhotographyError(null);
      try {
        const status = await getPhotographyStatus(property.id);
        if (isCurrent) setPhotographyStatus(status);
      } catch (error) {
        if (isCurrent) setPhotographyError(error instanceof Error ? error.message : "Failed to load photography status");
      } finally {
        if (isCurrent) setIsPhotographyLoading(false);
      }
    })();
    return () => { isCurrent = false; };
  }, [property]);

  const photographyLabel = !photographyStatus
    ? "Not requested"
    : photographyStatus.completed || photographyStatus.status?.toLowerCase() === "completed"
      ? "Completed"
      : "Requested — pending";
  const hasActivePhotographyRequest = Boolean(
    photographyStatus && (photographyStatus.requested || photographyStatus.completed || photographyStatus.status)
  );

  const handlePhotographyRequest = async () => {
    if (!property) return;
    setIsPhotographySubmitting(true);
    setPhotographyError(null);
    try {
      await requestProfessionalPhotography(property.id, photographyNotes);
      setPhotographyStatus({ status: "requested", requested: true, notes: photographyNotes.trim() || null });
      setPhotographyNotes("");
    } catch (error) {
      setPhotographyError(error instanceof Error ? error.message : "Failed to request professional photography");
    } finally {
      setIsPhotographySubmitting(false);
    }
  };

  const location = property
    ? [property.city, property.governorate].filter(Boolean).join(", ") || "North Coast"
    : "";

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const calendarMonthParam = `${viewYear}-${pad2(viewMonth + 1)}`;
  const todayStr = toDateOnlyString(today.getFullYear(), today.getMonth(), today.getDate());

  const {
    bookings: calendarBookings,
    isLoading: isCalendarLoading,
    error: calendarError,
  } = useOwnerCalendar({ propertyId: property?.id ?? "", month: calendarMonthParam });

  const calendarDays = buildCalendarDays(viewYear, viewMonth, todayStr, calendarBookings);
  const calendarMonthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  function goToPrevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }

  function goToNextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  // Stats without a confirmed backend source yet — placeholders, not fake data.
  const chartValues = [20, 24, 30, 34, 46, 58, 64, 72];
  const chartMonths = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"];

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-property-detail w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-property-detail { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12 pt-6 max-w-full w-full">
          <button
            onClick={() => router.push("/owner/properties")}
            className="flex items-center gap-2 text-sm font-semibold text-[#5E6470] hover:text-[#1A1A1A] transition-colors mb-4"
          >
            <span className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </span>
            Back to properties
          </button>

          {isLoading && (
            <p className="text-[#5E6470] text-sm">Loading property...</p>
          )}

          {!isLoading && error && (
            <p className="text-[#D64545] text-sm">Couldn&apos;t load this property: {error}</p>
          )}

          {!isLoading && !error && !property && (
            <p className="text-[#5E6470] text-sm">
              This property couldn&apos;t be found in your portfolio.
            </p>
          )}

          {!isLoading && !error && property && (
            <>
              {/* Hero */}
              <div className="relative w-full min-h-[320px] sm:h-[320px] rounded-[24px] overflow-hidden mb-6 bg-[#EAEAEA] flex flex-col justify-end">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt={property.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 w-full h-full flex items-center justify-center text-[#B8BCC4]">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="relative z-10 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className="text-white text-2xl sm:text-[28px] font-bold drop-shadow-lg leading-tight">
                      {property.title}
                    </h1>
                    <p className="text-white/85 text-xs sm:text-sm font-medium mt-1 flex items-center gap-2 flex-wrap">
                      {location}
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                          (listingStatusBadge[property.status] ?? {
                            className: "bg-white/20 text-white",
                          }).className
                        }`}
                      >
                        {listingStatusBadge[property.status]?.label ??
                          property.status.replace("_", " ")}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => router.push(`/owner/properties/${params.id}/edit`)}
                      className="bg-[#1B2A41] text-white text-xs sm:text-sm font-semibold px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg hover:bg-[#243652] transition-colors cursor-pointer"
                    >
                      Edit property
                    </button>
                    <button
                      onClick={() => router.push(`/owner/properties/${params.id}/preview`)}
                      className="bg-white text-[#1A1A1A] text-xs sm:text-sm font-semibold px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      Preview listing
                    </button>
                    <button className="flex items-center gap-1.5 bg-[#D64545] text-white text-xs sm:text-sm font-semibold px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg hover:bg-[#C13B3B] transition-colors cursor-pointer">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" /> SOS
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <ListingVisibilityControl
                  propertyId={property.id}
                  propertyTitle={property.title}
                  status={property.status}
                  onStatusChange={(status) => patchPropertyStatus(property.id, status)}
                />
              </div>

              {/* Stats row — Views/Saved/Bookings not wired to an endpoint yet */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
                <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
                  <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide mb-2">Views</p>
                  <p className="text-[#1A1A1A] font-bold text-3xl mb-1">—</p>
                  <p className="text-[#9AA1AC] text-xs">Coming soon</p>
                </div>
                <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
                  <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide mb-2">Saved</p>
                  <p className="text-[#1A1A1A] font-bold text-3xl mb-1">—</p>
                  <p className="text-[#9AA1AC] text-xs">Coming soon</p>
                </div>
                <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
                  <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide mb-2">Bookings</p>
                  <p className="text-[#1A1A1A] font-bold text-3xl mb-1">—</p>
                  <p className="text-[#9AA1AC] text-xs">Coming soon</p>
                </div>
                <div className="bg-[#1B2A41] rounded-2xl px-6 py-5 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">Nightly rate</p>
                      <p className="text-white font-bold text-xl">
                        {Number(property.nightlyRate).toLocaleString()}{" "}
                        <span className="text-white/50 text-xs font-medium">EGP</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">Rating</p>
                      <p className="text-[#C5A572] font-bold text-lg flex items-center gap-1 justify-end">
                        <Star className="w-4 h-4 fill-[#C5A572]" />{" "}
                        {property.totalReviews > 0 ? Number(property.averageRating).toFixed(1) : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Max guests</p>
                    <p className="text-white font-bold text-sm">{property.maxGuests}</p>
                  </div>
                </div>
              </div>

              {/* Views chart — placeholder until an analytics endpoint exists */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide">Views · last 7 days</p>
                    <p className="text-[#1A1A1A] font-bold text-2xl">—</p>
                    <p className="text-[#9AA1AC] text-xs">Analytics coming soon</p>
                  </div>
                </div>
                <ViewsChart values={chartValues} />
                <div className="flex justify-between text-[10px] text-[#9AA1AC] font-medium mt-1">
                  {chartMonths.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              </div>

              {/* Smart Lock — placeholder until smart lock endpoints are wired */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F4EBE1] flex items-center justify-center shrink-0"><Camera className="w-5 h-5 text-[#C5A572]" /></div>
                    <div>
                      <p className="text-[#1A1A1A] font-bold text-base">Professional Photography</p>
                      <p className="text-[#5E6470] text-xs mt-0.5">Request a Sahely team photo session for this property.</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${photographyLabel === "Completed" ? "bg-[#EAF7EE] text-[#1B7A43]" : hasActivePhotographyRequest ? "bg-[#F4EBE1] text-[#8A6A2E]" : "bg-gray-100 text-[#5E6470]"}`}>
                    {isPhotographyLoading ? "Checking…" : photographyLabel}
                  </span>
                </div>
                {photographyError && <p className="mb-3 text-xs font-medium text-[#D64545]">{photographyError}</p>}
                {!isPhotographyLoading && !hasActivePhotographyRequest && (
                  <div className="flex flex-col gap-3">
                    <textarea value={photographyNotes} onChange={(event) => setPhotographyNotes(event.target.value)} placeholder="Optional notes for the photography team" rows={2} className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#C5A572]" />
                    <button type="button" onClick={handlePhotographyRequest} disabled={isPhotographySubmitting} className="flex w-fit items-center gap-2 rounded-xl bg-[#1B2A41] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#243652] disabled:opacity-60">
                      {isPhotographySubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      Request professional photography
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-[#1B2A41] rounded-2xl px-6 py-11 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-white font-bold text-base">Smart Lock</p>
                  <span className="flex items-center gap-1.5 text-white/40 text-xs font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> STATUS UNAVAILABLE
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">Door status</p>
                    <p className="text-white/50 text-xs">Not connected yet</p>
                  </div>
                </div>

                <button
                  onClick={() => router.push(`/owner/properties/${params.id}/smart-lock`)}
                  className="w-full bg-white text-[#1B2A41] text-sm font-semibold py-3 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  Manage smart lock
                </button>
              </div>

              {/* Availability — derived from GET /properties/mine/calendar */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[#1A1A1A] font-bold text-base">Availability</p>
                    <p className="text-[#5E6470] text-xs mt-0.5">{calendarMonthLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={goToPrevMonth}
                      aria-label="Previous month"
                      className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5 text-[#5E6470]" />
                    </button>
                    <button
                      onClick={goToNextMonth}
                      aria-label="Next month"
                      className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#5E6470]" />
                    </button>
                    <button className="bg-[#C5A572] text-[#1B2A41] text-xs font-bold px-4 py-2 rounded-full hover:bg-[#B4966760] transition-colors">
                      Block days
                    </button>
                  </div>
                </div>

                {isCalendarLoading && (
                  <p className="text-[#5E6470] text-xs mb-2">Loading availability…</p>
                )}
                {!isCalendarLoading && calendarError && (
                  <p className="text-[#D64545] text-xs mb-2">Couldn&apos;t load calendar: {calendarError}</p>
                )}

                <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#9AA1AC] uppercase mb-2">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarDays.map((d, i) => {
                    const base = "h-10 rounded-lg flex items-center justify-center text-xs font-semibold";
                    let style = "bg-[#F7F5F1] text-[#1A1A1A]";
                    if (d.muted) style = "bg-transparent text-[#D8D3C8]";
                    if (d.state === "ongoing") style = "bg-[#1B7A43] text-white";
                    if (d.state === "upcoming") style = "bg-[#1B2A41] text-white";
                    if (d.state === "blocked") style = "bg-[#D64545] text-white";
                    return (
                      <div key={i} className={`${base} ${style}`}>
                        {d.day}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-5 mt-4 text-xs text-[#5E6470]">
                  {[
                    { label: "Ongoing", color: "#1B7A43" },
                    { label: "Upcoming", color: "#1B2A41" },
                    { label: "Owner days-off", color: "#D64545" },
                    { label: "Blocked", color: "#B8BCC4" },
                  ].map((item) => (
                    <span key={item.label} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recent Reviews — placeholder until reviews endpoint is wired */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[#1A1A1A] font-bold text-base">Recent Reviews</p>
                  <button className="text-[#C5A572] text-sm font-semibold hover:underline">See all</button>
                </div>
                {property.totalReviews > 0 ? (
                  <p className="text-[#5E6470] text-sm">
                    {property.totalReviews} reviews · {Number(property.averageRating).toFixed(1)} average — details coming soon.
                  </p>
                ) : (
                  <p className="text-[#9AA1AC] text-sm italic">No reviews yet.</p>
                )}
              </div>

              {/* Inspection Checklist — static, unrelated to a specific API yet */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
                <p className="text-[#1A1A1A] font-bold text-base mb-4">Inspection Checklist</p>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between bg-[#EAF7EE] rounded-xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#1B7A43]" />
                      <div>
                        <p className="text-sm font-semibold text-[#1A1A1A]">Pre check-in</p>
                        <p className="text-xs text-[#5E6470]">Clean &amp; verify before guest</p>
                      </div>
                    </div>
                    <span className="text-[#1B7A43] text-xs font-bold">DONE</span>
                  </div>

                  <button className="flex items-center justify-center gap-2 border-2 border-dashed border-[#D64545]/40 text-[#D64545] text-sm font-semibold py-3 rounded-xl hover:bg-[#D64545]/5 transition-colors">
                    <AlertTriangle className="w-4 h-4" /> Report damage
                  </button>
                </div>
              </div>

              {/* Upcoming Bookings — placeholder until bookings endpoint is wired */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
                <p className="text-[#1A1A1A] font-bold text-base mb-4">Upcoming Bookings</p>
                <p className="text-[#9AA1AC] text-sm italic">Coming soon.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

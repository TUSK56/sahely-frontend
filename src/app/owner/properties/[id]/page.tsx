"use client";

import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/src/components/layout/OwnerSidebar/ownersidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  Star,
  ChevronLeft,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface PropertyDetail {
  title: string;
  location: string;
  status: string;
  heroImage: string;
  views: number;
  viewsChange: string;
  saved: number;
  bookings: number;
  revenue: string;
  rating: number;
  occupancy: number;
  chart: number[];
  chartMonths: string[];
  reviews: { initials: string; name: string; rating: number; quote: string }[];
  upcoming: { initials: string; name: string; dates: string; guests: number; price: string }[];
}

const propertyData: Record<string, PropertyDetail> = {
  p1: {
    title: "Azure Beach Villa",
    location: "Hacienda Bay",
    status: "Active",
    heroImage:
      "https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=1400&q=80",
    views: 1284,
    viewsChange: "18% this wk",
    saved: 96,
    bookings: 12,
    revenue: "68.4k",
    rating: 4.8,
    occupancy: 88,
    chart: [20, 24, 30, 34, 46, 58, 64, 72],
    chartMonths: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"],
    reviews: [
      {
        initials: "NA",
        name: "Nour A.",
        rating: 5,
        quote: "Stunning villa, the pool was the highlight. Will return!",
      },
      {
        initials: "OK",
        name: "Omar K.",
        rating: 5,
        quote: "Exactly as pictured and spotless. Smooth check-in.",
      },
    ],
    upcoming: [
      { initials: "OK", name: "Omar K.", dates: "Jun 21–25", guests: 4, price: "EGP 18,000" },
    ],
  },
};

// Calendar day states for the visible sample month
const calendarDays = [
  { day: 31, muted: true },
  { day: 1 }, { day: 2 }, { day: 3 }, { day: 4 }, { day: 5 }, { day: 6 },
  { day: 7 }, { day: 8 }, { day: 9 }, { day: 10 }, { day: 11 }, { day: 12 }, { day: 13 },
  { day: 14, state: "ongoing" }, { day: 15, state: "ongoing" }, { day: 16, state: "ongoing" },
  { day: 17, state: "ongoing" }, { day: 18, state: "ongoing" }, { day: 19 }, { day: 20 },
  { day: 21, state: "upcoming" }, { day: 22, state: "upcoming" }, { day: 23, state: "upcoming" },
  { day: 24, state: "upcoming" }, { day: 25, state: "upcoming" }, { day: 26 }, { day: 27 },
  { day: 28, state: "blocked" }, { day: 29, state: "blocked" }, { day: 30 },
];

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
  const property = propertyData[params.id] ?? propertyData.p1;

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-property-detail">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-property-detail { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <Sidebar  />

      <div className="flex-1 flex flex-col min-w-0 ml-[260px]">
        <Navbar bgColor="bg-white" />

<div className="w-full px-8 pb-12 pt-6">
<button
  onClick={() => router.push("/owner/properties")}
  className="flex items-center gap-2 text-sm font-semibold text-[#5E6470] hover:text-[#1A1A1A] transition-colors mb-4"
>
  <span className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors">
    <ChevronLeft className="w-4 h-4" />
  </span>
  Back to properties
</button>

          {/* Hero */}
          <div className="relative w-full h-[320px] rounded-[24px] overflow-hidden mb-6">
            <img
              src={property.heroImage}
              alt={property.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 grid grid-cols-3 items-center">
              <div>
                <h1 className="text-white text-[28px] font-bold drop-shadow-lg">
                  {property.title}
                </h1>
                <p className="text-white/85 text-sm font-medium mt-1">
                  {property.location} ·{" "}
                  <span className="text-[#4ADE80] font-semibold">{property.status}</span>
                </p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => router.push(`/owner/properties/${params.id}/edit`)}
                  className="bg-[#1B2A41] text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-[#243652] transition-colors"
                >
                  Edit property
                </button>
               <button
  onClick={() => router.push(`/owner/properties/${params.id}/preview`)}
  className="bg-white text-[#1A1A1A] text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
>
  Preview listing
</button>
                <button className="flex items-center gap-1.5 bg-[#D64545] text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-[#C13B3B] transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" /> SOS
                </button>
              </div>
              <div />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
              <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide mb-2">Views</p>
              <p className="text-[#1A1A1A] font-bold text-3xl mb-1">{property.views.toLocaleString()}</p>
              <p className="text-[#1B7A43] text-xs font-semibold">↗ {property.viewsChange}</p>
            </div>
            <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
              <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide mb-2">Saved</p>
              <p className="text-[#1A1A1A] font-bold text-3xl mb-1">{property.saved}</p>
              <p className="text-[#5E6470] text-xs">in wishlists</p>
            </div>
            <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
              <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide mb-2">Bookings</p>
              <p className="text-[#1A1A1A] font-bold text-3xl mb-1">{property.bookings}</p>
              <p className="text-[#5E6470] text-xs">this season</p>
            </div>
            <div className="bg-[#1B2A41] rounded-2xl px-6 py-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">Revenue</p>
                  <p className="text-white font-bold text-xl">
                    {property.revenue} <span className="text-white/50 text-xs font-medium">EGP/mo</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">Rating</p>
                  <p className="text-[#C5A572] font-bold text-lg flex items-center gap-1 justify-end">
                    <Star className="w-4 h-4 fill-[#C5A572]" /> {property.rating}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Occupancy</p>
                <p className="text-white font-bold text-sm">{property.occupancy}%</p>
              </div>
            </div>
          </div>

          {/* Views chart */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-[#5E6470] text-xs font-semibold uppercase tracking-wide">Views · last 7 days</p>
                <p className="text-[#1A1A1A] font-bold text-2xl">{property.views.toLocaleString()}</p>
                <p className="text-[#1B7A43] text-xs font-semibold">↗ {property.viewsChange} vs last week</p>
              </div>
              <span className="text-[#C5A572] text-xs font-semibold bg-[#F4EBE1] px-3 py-1 rounded-full">
                Peak Sat
              </span>
            </div>
            <ViewsChart values={property.chart} />
            <div className="flex justify-between text-[10px] text-[#9AA1AC] font-medium mt-1">
              {property.chartMonths.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>

          {/* Smart Lock */}
          <div className="bg-[#1B2A41] rounded-2xl px-6 py-11 mb-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-white font-bold text-base">Smart Lock</p>
              <span className="flex items-center gap-1.5 text-[#4ADE80] text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" /> ONLINE
              </span>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Door · Locked</p>
                <p className="text-white/50 text-xs">Passcode active for current guest</p>
              </div>
            </div>

            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-2">
              Recent access
            </p>
            <div className="flex flex-col gap-2.5 mb-4">
              {[
                { label: "Guest entry · Nour A.", time: "Today 3:12 PM" },
                { label: "Guest exit · Nour A.", time: "Today 9:40 AM" },
              ].map((entry) => (
                <div key={entry.label} className="flex items-center justify-between text-xs">
                  <span className="text-white/80">{entry.label}</span>
                  <span className="text-white/40">{entry.time}</span>
                </div>
              ))}
            </div>

           <button
  onClick={() => router.push(`/owner/properties/${params.id}/smart-lock`)}
  className="w-full bg-white text-[#1B2A41] text-sm font-semibold py-3 rounded-xl hover:bg-gray-100 transition-colors"
>
  Manage smart lock
</button>
            <p className="text-white/30 text-[10px] text-center mt-2">
              Passcode locked during an active stay
            </p>
          </div>

          {/* Availability */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[#1A1A1A] font-bold text-base">Availability</p>
                <p className="text-[#5E6470] text-xs mt-0.5">June 2026</p>
              </div>
              <button className="bg-[#C5A572] text-[#1B2A41] text-xs font-bold px-4 py-2 rounded-full hover:bg-[#B4966760] transition-colors">
                Block days
              </button>
            </div>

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

            <div className="flex items-center gap-5 mt-4 text-xs text-[#5E6470]">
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

          {/* Recent Reviews */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[#1A1A1A] font-bold text-base">Recent Reviews</p>
              <button className="text-[#C5A572] text-sm font-semibold hover:underline">See all</button>
            </div>
            <div className="flex flex-col gap-4">
              {property.reviews.map((r) => (
                <div key={r.name} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#F4EBE1] text-[#1B2A41] text-xs font-bold flex items-center justify-center shrink-0">
                    {r.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-[#1A1A1A]">{r.name}</p>
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-[#C5A572] text-[#C5A572]" />
                        ))}
                      </span>
                    </div>
                    <p className="text-[#5E6470] text-xs italic mt-0.5">&quot;{r.quote}&quot;</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inspection Checklist */}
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

              <div className="flex items-center justify-between bg-[#FFF6E9] rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-2 border-[#D97706] shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#1A1A1A]">Post check-out</p>
                    <p className="text-xs text-[#D97706]">Window closes in 21h</p>
                  </div>
                </div>
                <button className="bg-[#1B2A41] text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-[#243652] transition-colors">
                  Start
                </button>
              </div>

              <button className="flex items-center justify-center gap-2 border-2 border-dashed border-[#D64545]/40 text-[#D64545] text-sm font-semibold py-3 rounded-xl hover:bg-[#D64545]/5 transition-colors">
                <AlertTriangle className="w-4 h-4" /> Report damage
              </button>
            </div>
          </div>

          {/* Upcoming Bookings */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100">
            <p className="text-[#1A1A1A] font-bold text-base mb-4">Upcoming Bookings</p>
            <div className="flex flex-col gap-3">
              {property.upcoming.map((b) => (
                <div
                  key={b.name}
                  className="flex items-center justify-between bg-[#F7F5F1] rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#1B2A41] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {b.initials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1A1A1A]">
                        {b.name} · {b.dates}
                      </p>
                      <p className="text-xs text-[#5E6470]">
                        {b.guests} guests · {b.price}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-[#1B2A41] text-white uppercase">
                    Upcoming
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
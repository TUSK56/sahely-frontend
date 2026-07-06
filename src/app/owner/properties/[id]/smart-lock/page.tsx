"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/src/components/layout/OwnerSidebar/ownersidebar";
import Navbar from "@/src/components/shared/Navbar";
import {
  ChevronLeft,
  Lock,
  Copy,
  RotateCw,
  ArrowRight,
  ArrowLeft,
  PlusCircle,
  Clock,
  ChevronRight,
} from "lucide-react";

interface AccessLogEntry {
  id: string;
  direction: "in" | "out";
  name: string;
  role: "guest" | "cleaning" | "owner";
  time: string;
  latest?: boolean;
}

interface SmartLockData {
  title: string;
  battery: number;
  syncedAgo: string;
  passcode: string;
  guestCheckedIn: boolean;
  checkoutDate: string;
  log: AccessLogEntry[];
}

const smartLockData: Record<string, SmartLockData> = {
  p1: {
    title: "Azure Beach Villa",
    battery: 86,
    syncedAgo: "2m ago",
    passcode: "482917",
    guestCheckedIn: true,
    checkoutDate: "Jun 25",
    log: [
      { id: "l1", direction: "in", name: "Omar Khalil (guest)", role: "guest", time: "Today 3:12 PM", latest: true },
      { id: "l2", direction: "out", name: "Omar Khalil (guest)", role: "guest", time: "Today 11:40 AM" },
      { id: "l3", direction: "in", name: "Cleaning · Sahely", role: "cleaning", time: "Jun 20 9:05 AM" },
      { id: "l4", direction: "out", name: "Cleaning · Sahely", role: "cleaning", time: "Jun 20 10:30 AM" },
      { id: "l5", direction: "in", name: "You (owner)", role: "owner", time: "Jun 18 6:20 PM" },
    ],
  },
};

const roleDotColor: Record<AccessLogEntry["role"], string> = {
  guest: "bg-[#1B7A43]",
  cleaning: "bg-[#1B7A43]",
  owner: "bg-[#C5A572]",
};

export default function SmartLockPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const data = smartLockData[params.id] ?? smartLockData.p1;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(data.passcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-smart-lock">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-smart-lock { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <Sidebar mode="owner" />

      <div className="flex-1 flex flex-col min-w-0 ml-[260px]">
        <Navbar bgColor="bg-white" />

        <div className="w-full px-8 pb-12 pt-6">
          {/* Breadcrumb */}
          <p className="text-xs text-[#5E6470] mb-4">
            <span>Portfolio</span>
            <span className="mx-1.5">/</span>
            <span>{data.title}</span>
            <span className="mx-1.5">/</span>
            <span className="text-[#1A1A1A] font-medium">Smart Access</span>
          </p>

          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => router.push(`/owner/properties/${params.id}`)}
              className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#5E6470] hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h1 className="text-[#1A1A1A] font-bold text-2xl">
              {data.title} — Smart Access
            </h1>
          </div>

          {/* Lock status bar */}
          <div className="bg-[#1B2A41] rounded-2xl px-6 py-5 flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="flex items-center gap-2 text-white font-semibold text-base">
                  Lock online
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
                </p>
                <p className="text-white/50 text-xs mt-0.5">
                  Battery {data.battery}% · synced {data.syncedAgo}
                </p>
              </div>
            </div>
            <span className="bg-[#1B7A43]/20 text-[#4ADE80] text-xs font-semibold px-3 py-1.5 rounded-full">
              Secure
            </span>
          </div>

          {/* Current passcode */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-3">
              Current passcode
            </p>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[#1A1A1A] font-bold text-4xl tracking-widest">
                {data.passcode}
              </p>
              <button
                onClick={handleCopy}
                className="w-11 h-11 rounded-xl border border-gray-200 flex items-center justify-center text-[#5E6470] hover:bg-gray-50 transition-colors shrink-0"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            {copied && (
              <p className="text-[#1B7A43] text-xs font-semibold mb-3">Copied to clipboard</p>
            )}

            {data.guestCheckedIn && (
              <div className="flex items-start gap-2 bg-[#FFF6E9] rounded-lg px-4 py-3 mb-4">
                <Lock className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <p className="text-xs text-[#8A6A2E]">
                  Guest checked in — passcode is locked until check-out ({data.checkoutDate}) for their security.
                </p>
              </div>
            )}

            <button
              disabled={data.guestCheckedIn}
              className="w-full flex items-center justify-center gap-2 bg-[#EAF0FB] text-[#5E6470] text-sm font-semibold py-3 rounded-xl disabled:cursor-not-allowed hover:bg-[#DCE6F7] transition-colors"
            >
              <RotateCw className="w-4 h-4" /> Change passcode (after check-out)
            </button>
          </div>

          {/* Access log */}
          <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[#1A1A1A] font-bold text-base">Access log</p>
              <button className="text-[#C5A572] text-xs font-semibold hover:underline">
                ↓ Export
              </button>
            </div>

            <div className="flex flex-col">
              {data.log.map((entry, i) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between py-3 ${
                    i !== data.log.length - 1 ? "border-b border-gray-50" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        entry.direction === "in" ? "bg-[#EAF7EE]" : "bg-[#F4EBE1]"
                      }`}
                    >
                      {entry.direction === "in" ? (
                        <ArrowRight className="w-3.5 h-3.5 text-[#1B7A43]" />
                      ) : (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#C5A572]" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1A1A1A]">{entry.name}</p>
                      <p className="text-xs text-[#5E6470]">
                        {entry.direction === "in" ? "Entered" : "Left"} · {entry.time}
                      </p>
                    </div>
                  </div>
                  {entry.latest && (
                    <span className={`w-2 h-2 rounded-full ${roleDotColor[entry.role]}`} />
                  )}
                </div>
              ))}
            </div>

            <button className="w-full text-center text-[#5E6470] text-sm font-semibold mt-3 pt-3 border-t border-gray-50 hover:text-[#1A1A1A] transition-colors">
              View full history
            </button>
          </div>

          {/* Access controls */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-3">
              Access controls
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <span className="flex items-center gap-3">
                  <PlusCircle className="w-5 h-5 text-[#1A1A1A]" />
                  <span className="text-sm font-semibold text-[#1A1A1A]">
                    One-time code for a visitor
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#9AA1AC]" />
              </button>
              <button className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <span className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[#1A1A1A]" />
                  <span className="text-sm font-semibold text-[#1A1A1A]">Auto-lock settings</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#9AA1AC]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
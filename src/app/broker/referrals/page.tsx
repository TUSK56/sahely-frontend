"use client";

import { useEffect, useState } from "react";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { getMyReferralCode, getMyReferrals, getMyReferralStats } from "@/src/lib/api/broker";

const asRecord = (value: unknown) => value && typeof value === "object" ? value as Record<string, unknown> : {};
const asList = (value: unknown) => Array.isArray(value) ? value : Array.isArray(asRecord(value).items) ? asRecord(value).items as unknown[] : [];
export default function BrokerReferralsPage() {
  const [data, setData] = useState<{ code: unknown; referrals: unknown; stats: unknown } | null>(null); const [error, setError] = useState<string | null>(null);
  const load = () => { setError(null); Promise.all([getMyReferralCode(), getMyReferrals(), getMyReferralStats()]).then(([code, referrals, stats]) => setData({ code, referrals, stats })).catch((value) => setError(value instanceof Error ? value.message : "Unable to load referrals.")); };
  useEffect(() => { void Promise.resolve().then(load); }, []); if (error) return <ErrorState message={error} onRetry={load} />; if (!data) return <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8]"><Loader size="lg" /></div>; const stats = asRecord(data.stats); const code = asRecord(data.code); const referrals = asList(data.referrals);
  return <div className="min-h-screen flex bg-[#F5F0E8]"><BrokerSidebar /><main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]"><Navbar /><div className="px-4 sm:px-6 lg:px-8 py-6"><h1 className="text-2xl font-bold text-[#1B2A41]">My referrals</h1><div className="rounded-2xl bg-[#1B2A41] text-white p-6 mt-5"><p className="text-sm text-white/60">Referral code</p><p className="text-2xl font-bold text-[#FFDF9D] mt-2">{String(code.referral_code ?? code.code ?? "Unavailable")}</p></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">{Object.entries(stats).filter(([, value]) => typeof value === "number" || typeof value === "string").map(([key, value]) => <div key={key} className="bg-white border border-[#EDEBE6] rounded-2xl p-4"><p className="text-xs text-[#8A8D98] uppercase">{key.replace(/_/g, " ")}</p><p className="font-bold text-lg text-[#1B2A41] mt-2">{String(value)}</p></div>)}</div><section className="bg-white border border-[#EDEBE6] rounded-2xl p-5 mt-5"><h2 className="font-semibold text-[#1B2A41]">Referral activity</h2>{referrals.length ? <ul className="mt-3 divide-y">{referrals.map((item, index) => <li key={index} className="py-3 text-sm text-[#45464E]">{String(asRecord(item).name ?? asRecord(item).email ?? asRecord(item).id ?? "Referral")}</li>)}</ul> : <p className="text-sm text-[#6B7280] mt-3">No referrals yet.</p>}</section></div></main></div>;
}

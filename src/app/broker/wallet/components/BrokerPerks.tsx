"use client";

import { useState } from "react";
import { redeemStayPerk, type BrokerPerk } from "@/src/lib/api/broker";

export function BrokerPerks({ perks }: { perks: BrokerPerk[] }) {
  const [propertyId, setPropertyId] = useState(""); const [checkIn, setCheckIn] = useState(""); const [checkOut, setCheckOut] = useState(""); const [message, setMessage] = useState<string | null>(null); const [submitting, setSubmitting] = useState(false);
  const redeem = async () => { setSubmitting(true); setMessage(null); try { await redeemStayPerk({ property_id: propertyId, check_in: checkIn, check_out: checkOut }); setMessage("Stay perk redemption submitted."); } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to redeem stay perk."); } finally { setSubmitting(false); } };
  if (!perks.length) return null;
  return <section className="bg-white rounded-2xl border border-[#EDEBE6] p-5"><h2 className="font-bold text-[#1B2A41]">Broker perks</h2><div className="mt-3 space-y-2">{perks.map((perk) => <div key={perk.id} className="rounded-xl bg-[#F5F0E8] p-3"><p className="text-sm font-semibold text-[#1B2A41]">{perk.title}</p>{perk.description && <p className="text-xs text-[#6B7280] mt-1">{perk.description}</p>}</div>)}</div><div className="grid sm:grid-cols-3 gap-2 mt-4"><input value={propertyId} onChange={(event) => setPropertyId(event.target.value)} placeholder="Property ID" className="rounded-lg border p-2 text-sm" /><input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} className="rounded-lg border p-2 text-sm" /><input type="date" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} className="rounded-lg border p-2 text-sm" /></div><button disabled={submitting || !propertyId || !checkIn || !checkOut} onClick={redeem} className="mt-3 rounded-xl bg-[#1B2A41] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{submitting ? "Submitting…" : "Redeem stay perk"}</button>{message && <p className="text-xs text-[#6B7280] mt-2">{message}</p>}</section>;
}

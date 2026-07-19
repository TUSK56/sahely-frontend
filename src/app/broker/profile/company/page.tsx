"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useBrokerProfile } from "@/src/features/hooks/useBrokerData";

export default function BrokerCompanyProfilePage() {
  const router = useRouter(); const resource = useBrokerProfile(); const [saving, setSaving] = useState(false); const [saveError, setSaveError] = useState<string | null>(null);
  const save = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); const companyName = String(form.get("company_name") ?? "").trim(); const bio = String(form.get("bio") ?? "").trim(); if (!companyName) return; setSaving(true); setSaveError(null); try { await resource.update({ company_name: companyName, bio }); router.push("/broker/profile"); } catch (error) { setSaveError(error instanceof Error ? error.message : "Unable to update broker profile."); } finally { setSaving(false); } };
  if (resource.isLoading) return <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center"><Loader size="lg" /></div>;
  if (resource.error || !resource.profile) return <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center px-4"><ErrorState message={resource.error || "Unable to load broker profile."} onRetry={resource.refetch} /></div>;
  return <div className="min-h-screen bg-[#F5F0E8]"><Navbar /><main className="max-w-2xl mx-auto px-5 py-10"><button onClick={() => router.push("/broker/profile")} className="flex items-center gap-2 text-[#1B2A41] mb-8"><ChevronLeft className="w-5 h-5" /> Back to profile</button><h1 className="text-2xl font-bold text-[#1B2A41]">Edit broker profile</h1><p className="text-sm text-[#6B7280] mt-1 mb-8">Update your company details as they appear to owners and renters.</p><form onSubmit={save} className="space-y-5"><label className="block text-sm font-semibold text-[#1B2A41]">Company name<input name="company_name" defaultValue={resource.profile.companyName} required maxLength={120} className="mt-2 w-full rounded-xl border border-[#D8D3C8] bg-white px-4 py-3 outline-none focus:border-[#C5A572]" /></label><label className="block text-sm font-semibold text-[#1B2A41]">Bio<textarea name="bio" defaultValue={resource.profile.bio} maxLength={500} rows={5} className="mt-2 w-full rounded-xl border border-[#D8D3C8] bg-white px-4 py-3 outline-none resize-none focus:border-[#C5A572]" /></label>{saveError && <p className="text-sm text-red-600">{saveError}</p>}<button type="submit" disabled={saving} className="w-full rounded-xl bg-[#1B2A41] text-white font-semibold py-3.5 disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button></form></main></div>;
}

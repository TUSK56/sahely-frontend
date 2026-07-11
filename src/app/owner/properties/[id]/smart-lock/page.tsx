"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { apiFetch } from "@/src/lib/api/client";

export default function SmartLockPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { properties, isLoading, error } = useOwnerProperties();

  const property = properties.find((p) => p.id === params.id);

  const [copied, setCopied] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [emergencyReason, setEmergencyReason] = useState("");
  const [isSubmittingEmergency, setIsSubmittingEmergency] = useState(false);
  const [emergencyError, setEmergencyError] = useState<string | null>(null);
  const [emergencySuccess, setEmergencySuccess] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText("——");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleEmergencyAccess = async () => {
    if (!property || !emergencyReason.trim()) return;
    setIsSubmittingEmergency(true);
    setEmergencyError(null);
    try {
      await apiFetch(`/properties/${property.id}/smart-lock/emergency-access`, {
        method: "POST",
        body: JSON.stringify({ reason: emergencyReason.trim() }),
      });
      setEmergencySuccess(true);
      setEmergencyReason("");
      setTimeout(() => {
        setIsEmergencyOpen(false);
        setEmergencySuccess(false);
      }, 2000);
    } catch (e) {
      setEmergencyError(e instanceof Error ? e.message : "Failed to request emergency access");
    } finally {
      setIsSubmittingEmergency(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-smart-lock w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-smart-lock { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12 pt-6 max-w-full w-full">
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
              {/* Breadcrumb */}
              <p className="text-xs text-[#5E6470] mb-4">
                <span>Portfolio</span>
                <span className="mx-1.5">/</span>
                <span>{property.title}</span>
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
                  {property.title} — Smart Access
                </h1>
              </div>

              {/* Lock status bar — real online/battery status not wired yet */}
              <div className="bg-[#1B2A41] rounded-2xl px-6 py-5 flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="flex items-center gap-2 text-white font-semibold text-base">
                      Lock status
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                    </p>
                    <p className="text-white/50 text-xs mt-0.5">
                      Status not connected yet
                    </p>
                  </div>
                </div>
                <span className="bg-white/10 text-white/60 text-xs font-semibold px-3 py-1.5 rounded-full">
                  Unknown
                </span>
              </div>

              {/* Current passcode — placeholder until Smart Lock Online Status is wired */}
              <div className="bg-white rounded-2xl px-6 py-12 shadow-sm border border-gray-100 mb-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-3">
                  Current passcode
                </p>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[#1A1A1A] font-bold text-4xl tracking-widest">——</p>
                  <button
                    onClick={handleCopy}
                    className="w-11 h-11 rounded-xl border border-gray-200 flex items-center justify-center text-[#5E6470] hover:bg-gray-50 transition-colors shrink-0"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>

                {copied && (
                  <p className="text-[#1B7A43] text-xs font-semibold mb-3">Copied to clipboard</p>
                )}

                <p className="text-xs text-[#9AA1AC] mb-4">
                  Live passcode not connected yet.
                </p>

                <button
                  disabled
                  className="w-full flex items-center justify-center gap-2 bg-[#EAF0FB] text-[#5E6470] text-sm font-semibold py-3 rounded-xl disabled:cursor-not-allowed hover:bg-[#DCE6F7] transition-colors"
                >
                  <RotateCw className="w-4 h-4" /> Change passcode
                </button>
              </div>

              {/* Access log — placeholder until Smart Lock Access Log is wired */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[#1A1A1A] font-bold text-base">Access log</p>
                  <button className="text-[#C5A572] text-xs font-semibold hover:underline">
                    ↓ Export
                  </button>
                </div>
                <p className="text-[#9AA1AC] text-sm italic py-6 text-center">
                  Access history not connected yet.
                </p>
              </div>

              {/* Access controls */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-3">
                  Access controls
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setIsEmergencyOpen(true)}
                    className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <PlusCircle className="w-5 h-5 text-[#D64545]" />
                      <span className="text-sm font-semibold text-[#1A1A1A]">
                        Emergency access
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#9AA1AC]" />
                  </button>
                  <button
                    disabled
                    className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-100 flex items-center justify-between opacity-50 cursor-not-allowed"
                  >
                    <span className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-[#1A1A1A]" />
                      <span className="text-sm font-semibold text-[#1A1A1A]">Auto-lock settings</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#9AA1AC]" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Emergency access modal */}
      {isEmergencyOpen && property && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl px-6 py-6 max-w-sm w-full shadow-xl">
            {emergencySuccess ? (
              <div className="text-center py-4">
                <p className="text-[#1B7A43] font-semibold text-sm">
                  Emergency access requested.
                </p>
              </div>
            ) : (
              <>
                <h3 className="text-[#1A1A1A] font-bold text-lg mb-2">Request emergency access</h3>
                <p className="text-[#5E6470] text-sm mb-4">
                  This unlocks the property immediately outside a normal check-in flow. Give a reason.
                </p>

                {emergencyError && (
                  <div className="flex items-center gap-2 bg-[#FBEAEA] border border-[#F0C4C4] text-[#D64545] text-xs rounded-xl px-3 py-2.5 mb-3">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {emergencyError}
                  </div>
                )}

                <textarea
                  value={emergencyReason}
                  onChange={(e) => setEmergencyReason(e.target.value)}
                  rows={3}
                  placeholder="e.g. Guest locked out"
                  className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors resize-none mb-4"
                />

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsEmergencyOpen(false)}
                    disabled={isSubmittingEmergency}
                    className="flex-1 text-sm font-semibold text-[#5E6470] border border-gray-200 rounded-xl py-2.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEmergencyAccess}
                    disabled={isSubmittingEmergency || !emergencyReason.trim()}
                    className="flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-[#D64545] rounded-xl py-2.5 hover:bg-[#C13B3B] transition-colors disabled:opacity-60"
                  >
                    {isSubmittingEmergency && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Request Access
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
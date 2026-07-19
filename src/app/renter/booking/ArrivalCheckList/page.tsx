"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock, Check, Camera, AlertTriangle, AlertCircle, Sparkles, Loader2 } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import { BookingHeaderTabs } from "../components/BookingHeaderTabs";
import { useArrivalChecklist } from "../hooks/useArrivalChecklist";

function ArrivalCheckListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("id") ?? undefined;
  const {
    items,
    loading,
    error,
    toggleItem,
    submitChecklist,
    submitting,
    submitError,
    submitted,
  } = useArrivalChecklist(bookingId, { forceLive: true });
  const [issueText, setIssueText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotos((prev) => [...prev, URL.createObjectURL(file)]);
    e.target.value = "";
  };

  const removePhoto = (index: number) =>
    setPhotos((prev) => prev.filter((_, i) => i !== index));

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-[#C5A572]" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F5F0E8]">
        <Navbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-[#5E6470] text-sm">
          <AlertCircle className="h-6 w-6 text-red-500" />
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className=" min-h-screen flex flex-col bg-[#F5F0E8]">
      <Navbar />

      <div className="w-full px-4 sm:px-6 lg:px-8 pb-10 pt-5">
        <BookingHeaderTabs activeTabLabel="Active" />

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-5 text-sm">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-[#5E6470] font-medium transition-colors hover:text-[#1B2A41] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Active
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-semibold text-[#1A1A1A]">Arrival Checklist</span>
        </div>

        <div className="w-full flex flex-col gap-5">
          {/* Countdown banner */}
          <div className="rounded-2xl bg-[#1B2A41] px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                <Clock className="w-5 h-5 text-[#C5A572]" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Open for 1h 24m</p>
                <p className="text-xs text-white/60 mt-0.5">
                  Complete within 2h and confirm the home matches the listing.
                </p>
              </div>
            </div>
            <span className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#C5A572] text-xs font-bold">
              +5
            </span>
          </div>

          <p className="text-sm text-[#5E6470]">
            Tap through the first checklist. Tap the camera icon if something isn&apos;t right.
          </p>

          {/* Checklist */}
          <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5">
            <div className="flex flex-col gap-3">
              {(items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 w-full px-3 py-3 bg-[#5E647017] rounded-xl"
                >
                  <button
                    onClick={() => toggleItem(item.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        item.checked
                          ? "bg-green-600"
                          : "border-2 border-gray-300 group-hover:border-[#22C55E]/60"
                      }`}
                    >
                      {item.checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        item.checked ? "text-[#9CA3AF]" : "text-[#1A1A1A] font-medium"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>

                  {!item.checked && (
                    <button
                      aria-label={`Flag issue with ${item.label}`}
                      className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#1B2A41]/10 text-[#1B2A41] transition-colors hover:bg-[#1B2A41]/20 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Report an issue */}
          <div className="rounded-2xl border border-[#F3D5D5] bg-[#FBEDED] p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
              <h3 className="text-sm font-bold text-[#1A1A1A]">Report an Issue</h3>
            </div>
            <textarea
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
              placeholder="Describe what's wrong — e.g. burner is missing its knob..."
              className="w-full min-h-[72px] resize-none rounded-xl border border-[#F3D5D5] bg-white p-3 text-sm text-[#1A1A1A] placeholder-[#9CA3AF] outline-none transition-colors focus:border-[#DC2626]"
            />
            <div className="flex flex-wrap items-center gap-3 mt-3">
              {photos.map((photo, i) => (
                <div
                  key={i}
                  className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#F3D5D5]"
                >
                  <img src={photo} alt="" className="h-full w-full object-cover" />
                  <button
                    onClick={() => removePhoto(i)}
                    aria-label="Remove photo"
                    className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/60 text-white text-[10px] cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
              <label className="flex w-16 h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-dashed border-[#F3D5D5] text-[#DC2626] transition-colors hover:border-[#DC2626]">
                <Camera className="w-4 h-4" />
                <span className="text-[10px] font-medium">Photo</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleAddPhoto} />
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col items-center gap-2 mt-1 pb-4">
            <button
              onClick={() => submitChecklist()}
              disabled={submitting}
              className={`flex items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white shadow-sm transition-colors ${
                submitting
                  ? "bg-[#1B2A41]/60 cursor-not-allowed"
                  : "bg-[#1B2A41] hover:bg-[#243652] cursor-pointer"
              }`}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#C5A572]" />
              )}
              {submitting ? "Submitting…" : "Submit & earn +5 points"}
            </button>
            {submitError && (
              <p className="text-xs font-medium text-red-500">{submitError}</p>
            )}
            {submitted && !submitError && (
              <p className="text-xs font-medium text-[#22C55E]">
                Checklist submitted — thanks for confirming your arrival!
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ArrivalCheckListPage() {
  return (
    <Suspense fallback={null}>
      <ArrivalCheckListContent />
    </Suspense>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown, Check } from "lucide-react";
import Button from "@/src/components/ui/Button";
import { generateBrokerReferralLink, type BrokerReferral } from "@/src/lib/api/broker";
import { submitPropertyReferral } from "@/src/lib/api/referral";
import { ApiError } from "@/src/lib/api/client";
import { onBrokerStatusChanged } from "@/src/lib/brokerStatusSync";
import { LOCATION_AREAS } from "../data/locationAreas";
import { IoLinkOutline } from "react-icons/io5";

const LABEL_CLASS =
  "text-[10px] font-medium uppercase  text-[#45464E] block mb-2";
const FIELD_CLASS =
  "w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-xl text-sm text-[#1B2A41] placeholder:text-[#B4B7C0] outline-none focus:border-[#C5A572] transition-colors";

interface ReferFormState {
  ownerName: string;
  phone: string;
  propertyName: string;
  locationArea: string;
}

const INITIAL_STATE: ReferFormState = {
  ownerName: "",
  phone: "",
  propertyName: "",
  locationArea: "",
};

export function ReferPropertyForm() {
  const [referral, setReferral] = useState<BrokerReferral | null>(null);
  const [form, setForm] = useState<ReferFormState>(INITIAL_STATE);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = () => generateBrokerReferralLink().then(setReferral).catch(() => undefined);
    load();
    return onBrokerStatusChanged(load);
  }, []);

  const handleChange = (field: keyof ReferFormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCopyLink = () => {
    // Never fall back to `referral.code` here — copying the bare code as a
    // "link" is exactly the dead/inert share affordance this gating exists
    // to prevent while the broker isn't approved yet.
    if (!referral?.link) return;
    navigator.clipboard.writeText(referral.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await submitPropertyReferral(form);
      showToast("Referral submitted successfully.");
      setForm(INITIAL_STATE);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to submit referral.";
      showToast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label className={LABEL_CLASS}>Owner Name</label>
        <input
          type="text"
          placeholder="Full name"
          value={form.ownerName}
          onChange={handleChange("ownerName")}
          required
          className={FIELD_CLASS}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Phone</label>
        <input
          type="tel"
          placeholder="+20..."
          value={form.phone}
          onChange={handleChange("phone")}
          required
          className={FIELD_CLASS}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Property Name</label>
        <input
          type="text"
          placeholder="Property name"
          value={form.propertyName}
          onChange={handleChange("propertyName")}
          required
          className={FIELD_CLASS}
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>Location Area</label>
        <div className="relative">
          <select
            value={form.locationArea}
            onChange={handleChange("locationArea")}
            required
            className={`${FIELD_CLASS} appearance-none pr-10 ${
              form.locationArea ? "" : "text-[#B4B7C0]"
            }`}
          >
            <option value="" disabled>
              Select area
            </option>
            {LOCATION_AREAS.map((area) => (
              <option key={area} value={area} className="text-[#1B2A41]">
                {area}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#8A8D98] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {referral && !referral.link ? (
        referral.message && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            {referral.message}
          </div>
        )
      ) : (
        <button
          type="button"
          onClick={handleCopyLink}
          disabled={!referral?.link}
          className="flex items-center justify-center gap-2
           rounded-xl border border-dashed border-[#C5A358]
           bg-[#C5A3580D] px-5 py-3.5 text-sm
           text-[#C5A358]  transition-colors
           cursor-pointer disabled:opacity-50
           disabled:cursor-not-allowed"
        >
          {copied ? <Check className="w-4 h-4" /> : <IoLinkOutline className="w-4 h-4" />}
          {copied ? "Copied" : "Copy My Referral Link"}
        </button>
      )}

      <Button
        type="submit"
        variant="dark"
        isLoading={isSubmitting}
        className="w-full py-3.5"
      >
        Submit Referral
      </Button>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1B2A41] text-[#C5A572] border border-[#C5A572]/30 px-6 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 animate-fade-in">
          <span className="font-bold text-[13px]">{toastMessage}</span>
        </div>
      )}
    </form>
  );
}

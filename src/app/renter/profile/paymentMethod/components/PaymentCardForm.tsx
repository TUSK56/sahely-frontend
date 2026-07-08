"use client";

import { FormEvent, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Button from "@/src/components/ui/Button";

interface PaymentCardFormProps {
  cardNumber: string;
  expiry: string;
  cvv: string;
  name: string;
  onCardNumberChange: (value: string) => void;
  onExpiryChange: (value: string) => void;
  onCvvChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onSubmit: () => void;
  onCvvFocus?: () => void;
  onCvvBlur?: () => void;
  isSubmitting?: boolean;
}

const INPUT_CLASSES =
  "w-full px-4 py-3 bg-white rounded-full border  text-sm text-[#1A1A1A] placeholder-[#9CA3AF] outline-none border-[#C5A572] ";

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function PaymentCardForm({
  cardNumber,
  expiry,
  cvv,
  name,
  onCardNumberChange,
  onExpiryChange,
  onCvvChange,
  onNameChange,
  onSubmit,
  onCvvFocus,
  onCvvBlur,
  isSubmitting,
}: PaymentCardFormProps) {
  const [showCvv, setShowCvv] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label
          htmlFor="card-number"
          className="text-xs font-semibold text-[#5E6470] mb-1.5 block"
        >
          Card Number
        </label>
        <div className="relative">
          <input
            id="card-number"
            type="text"
            inputMode="numeric"
            placeholder="4242 4242 4242 4242"
            value={cardNumber}
            onChange={(e) => onCardNumberChange(formatCardNumber(e.target.value))}
            className={`${INPUT_CLASSES} pr-14`}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black italic text-[#1A1A6B] bg-[#EDEBE6] px-2 py-1 rounded">
            VISA
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="expiry"
            className="text-xs font-semibold text-[#5E6470] mb-1.5 block"
          >
            Expiry Date
          </label>
          <input
            id="expiry"
            type="text"
            inputMode="numeric"
            placeholder="MM / YY"
            value={expiry}
            onChange={(e) => onExpiryChange(formatExpiry(e.target.value))}
            className={INPUT_CLASSES}
          />
        </div>

        <div>
          <label htmlFor="cvv" className="text-xs font-semibold text-[#5E6470] mb-1.5 block">
            CVV
          </label>
          <div className="relative">
            <input
              id="cvv"
              type={showCvv ? "text" : "password"}
              inputMode="numeric"
              placeholder="•••"
              maxLength={4}
              value={cvv}
              onChange={(e) => onCvvChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
              onFocus={onCvvFocus}
              onBlur={onCvvBlur}
              className={`${INPUT_CLASSES} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowCvv((v) => !v)}
              aria-label={showCvv ? "Hide CVV" : "Show CVV"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#1A1A1A] cursor-pointer transition-colors"
            >
              {showCvv ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="card-name" className="text-xs font-semibold text-[#5E6470] mb-1.5 block">
          Name on Card
        </label>
        <input
          id="card-name"
          type="text"
          placeholder="Toka Yaser"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          className={INPUT_CLASSES}
        />
      </div>

      <p className="text-[11px] text-[#9CA3AF] text-center leading-relaxed">
        Your card is used for identity verification and will not be charged without your consent.
      </p>

      <Button type="submit" variant="primary" isLoading={isSubmitting} className="w-full">
        Save Card &amp; Complete Setup
      </Button>
    </form>
  );
}
"use client";

import { FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";
import Button from "@/src/components/ui/Button";

interface AddCreditModalProps {
  currency: string;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (amount: number) => Promise<boolean>;
}

const QUICK_AMOUNTS = [500, 1000, 2500, 5000];

export default function AddCreditModal({
  currency,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: AddCreditModalProps) {
  const [amount, setAmount] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);

    if (!amount || Number.isNaN(parsed) || parsed <= 0) {
      setValidationError("Enter a valid amount greater than zero.");
      return;
    }

    setValidationError(null);
    const success = await onSubmit(parsed);
    if (success) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[#1A1A1A]">Add Credit</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-[#9CA3AF] hover:text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="credit-amount" className="text-xs font-semibold text-[#5E6470] mb-1.5 block">
              Amount ({currency})
            </label>
            <input
              id="credit-amount"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              placeholder="e.g. 500"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setValidationError(null);
              }}
              autoFocus
              className="w-full px-4 py-3 rounded-xl border border-[#EDEBE6] text-sm text-[#1A1A1A] outline-none focus:border-[#C5A572] transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => {
                  setAmount(String(quick));
                  setValidationError(null);
                }}
                className="px-3.5 py-1.5 rounded-full border border-[#EDEBE6] text-xs font-semibold text-[#5E6470] hover:border-[#C5A572] hover:text-[#1B2A41] transition-colors cursor-pointer"
              >
                +{quick.toLocaleString()}
              </button>
            ))}
          </div>

          {(validationError || error) && (
            <p className="text-xs font-medium text-red-500">{validationError ?? error}</p>
          )}

          <div className="flex gap-3 mt-1">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting} className="flex-1">
              Add Credit
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

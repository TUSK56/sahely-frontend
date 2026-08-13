"use client";

import { Minus, Plus } from "lucide-react";

/* GuestRow component  */

export interface GuestRowProps {
  label: string;
  subtitle?: string;
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementDisabled?: boolean;
  incrementDisabled?: boolean;
}

export function GuestRow({
  label,
  subtitle,
  value,
  onDecrement,
  onIncrement,
  decrementDisabled,
  incrementDisabled,
}: GuestRowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#1A1A1A]">{label}</p>
        {subtitle && <p className="text-xs text-[#9CA3AF] mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-5">
        <button
          onClick={onDecrement}
          disabled={decrementDisabled}
          aria-label={`Decrease ${label}`}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-400 bg-white text-[#374151] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-bold text-[#1A1A1A]">{value}</span>
        <button
          onClick={onIncrement}
          disabled={incrementDisabled}
          aria-label={`Increase ${label}`}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-[#1B2A41] text-white hover:bg-[#243552] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default GuestRow;

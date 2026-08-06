"use client";

import { useMemo } from "react";

/** Same E.164 rule used by signup and edit-profile validation. */
export const PHONE_REGEX = /^\+[1-9][0-9]{9,14}$/;

export const COUNTRY_DIAL_CODES = [
  { code: "EG", dial: "+20", label: "Egypt (+20)" },
  { code: "SA", dial: "+966", label: "Saudi Arabia (+966)" },
  { code: "AE", dial: "+971", label: "UAE (+971)" },
  { code: "KW", dial: "+965", label: "Kuwait (+965)" },
  { code: "QA", dial: "+974", label: "Qatar (+974)" },
  { code: "BH", dial: "+973", label: "Bahrain (+973)" },
  { code: "OM", dial: "+968", label: "Oman (+968)" },
  { code: "JO", dial: "+962", label: "Jordan (+962)" },
  { code: "LB", dial: "+961", label: "Lebanon (+961)" },
  { code: "US", dial: "+1", label: "United States (+1)" },
  { code: "GB", dial: "+44", label: "United Kingdom (+44)" },
  { code: "FR", dial: "+33", label: "France (+33)" },
  { code: "DE", dial: "+49", label: "Germany (+49)" },
  { code: "TR", dial: "+90", label: "Turkey (+90)" },
] as const;

const DEFAULT_DIAL = "+20";

function parsePhone(value: string): { dial: string; national: string } {
  const cleaned = value.replace(/\s/g, "");
  if (!cleaned) return { dial: DEFAULT_DIAL, national: "" };

  const sorted = [...COUNTRY_DIAL_CODES].sort((a, b) => b.dial.length - a.dial.length);
  for (const country of sorted) {
    if (cleaned.startsWith(country.dial)) {
      return {
        dial: country.dial,
        national: cleaned.slice(country.dial.length).replace(/\D/g, ""),
      };
    }
  }

  const match = cleaned.match(/^\+(\d{1,3})(.*)$/);
  if (match) {
    return {
      dial: `+${match[1]}`,
      national: match[2].replace(/\D/g, ""),
    };
  }

  return { dial: DEFAULT_DIAL, national: cleaned.replace(/\D/g, "") };
}

export function composePhone(dial: string, national: string): string {
  return `${dial}${national.replace(/\D/g, "")}`;
}

interface PhoneNumberInputProps {
  value: string;
  onChange: (fullPhone: string) => void;
  hasError?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Outer flex container classes */
  className?: string;
  selectClassName?: string;
  inputClassName?: string;
}

export default function PhoneNumberInput({
  value,
  onChange,
  hasError = false,
  name,
  id,
  placeholder = "1XX XXX XXXX",
  disabled = false,
  className = "",
  selectClassName = "",
  inputClassName = "",
}: PhoneNumberInputProps) {
  const { dial, national } = useMemo(() => parsePhone(value), [value]);
  const knownDial = COUNTRY_DIAL_CODES.some((c) => c.dial === dial);

  return (
    <div className={`flex gap-2 ${className}`}>
      <select
        aria-label="Country code"
        value={dial}
        disabled={disabled}
        onChange={(e) => {
          onChange(composePhone(e.target.value, national));
        }}
        className={
          selectClassName ||
          [
            "shrink-0 rounded-xl border bg-white px-2 py-3 text-sm text-gray-900 outline-none transition-all duration-150",
            hasError
              ? "border-red-400 focus:ring-2 focus:ring-red-200"
              : "border-gray-200 focus:border-[#C49A3C] focus:ring-2 focus:ring-[#C49A3C]/20",
          ].join(" ")
        }
      >
        {!knownDial && (
          <option value={dial}>{dial}</option>
        )}
        {COUNTRY_DIAL_CODES.map((country) => (
          <option key={country.code} value={country.dial}>
            {country.label}
          </option>
        ))}
      </select>
      <input
        type="tel"
        inputMode="numeric"
        name={name}
        id={id}
        disabled={disabled}
        placeholder={placeholder}
        value={national}
        onChange={(e) => onChange(composePhone(dial, e.target.value))}
        className={
          inputClassName ||
          [
            "w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all duration-150",
            "placeholder:text-gray-300",
            hasError
              ? "border-red-400 focus:ring-2 focus:ring-red-200"
              : "border-gray-200 focus:border-[#C49A3C] focus:ring-2 focus:ring-[#C49A3C]/20",
          ].join(" ")
        }
      />
    </div>
  );
}

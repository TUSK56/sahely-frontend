"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Copy, Check, Info, Loader2, LockKeyhole, Unplug } from "lucide-react";
import type { DoorLockStatus } from "@/src/types/booking";

const PAGE_BG = "#0B1220";
const PANEL_BG = "#141D30";
const PANEL_BORDER = "#232D42";
const CODE_BOX_BG = "#0F1728";
const MUTED = "#7C8698";
const GOLD = "#C5A572";

interface PinEntryProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

function PinEntry({ length, value, onChange, disabled, hasError }: PinEntryProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  // Refocus the first box whenever a fresh error comes back
  useEffect(() => {
    if (hasError) inputRefs.current[0]?.focus();
  }, [hasError]);

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/[^0-9]/g, "").slice(-1);
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join("").slice(0, length));
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-center gap-2">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoFocus={i === 0}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          aria-label={`Passcode digit ${i + 1}`}
          className="flex h-10 w-8 items-center justify-center rounded-lg border text-center text-base font-bold text-white outline-none transition-colors disabled:opacity-50"
          style={{
            backgroundColor: CODE_BOX_BG,
            borderColor: hasError ? "#DC2626" : "transparent",
          }}
        />
      ))}
    </div>
  );
}

interface DoorPasscodeCardProps {
  status: DoorLockStatus;
  propertyName: string;
  distanceKm: number;
  unlockRadiusKm: number;
  code: string;
  checkInLabel: string;
  checkOutLabel: string;
  copied: boolean;
  onCopyCode: () => void;
  pinLength: number;
  verifying: boolean;
  pinError: string | null;
  onSubmitCode: (pin: string) => void;
  onBack: () => void;
}

export function DoorPasscodeCard({
  status,
  propertyName,
  distanceKm,
  unlockRadiusKm,
  code,
  checkInLabel,
  checkOutLabel,
  copied,
  onCopyCode,
  pinLength,
  verifying,
  pinError,
  onSubmitCode,
  onBack,
}: DoorPasscodeCardProps) {
  const isLocked = status === "locked";
  const digits = code.split("");

  const [pin, setPin] = useState("");
  useEffect(() => {
    if (pinError) setPin("");
  }, [pinError]);

  const isPinComplete = pin.length === pinLength;

  return (
    <div
      className="w-full max-w-full rounded-3xl px-5 pb-6 pt-5 shadow-xl"
      style={{ backgroundColor: PAGE_BG }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors hover:opacity-80"
          style={{ backgroundColor: PANEL_BG, borderColor: PANEL_BORDER }}
        >
          <ChevronLeft className="h-4 w-4 text-white/80" />
        </button>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            isLocked ? "bg-[#3A1420] text-[#FCA5A5]" : "bg-[#12291D] text-[#4ADE80]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${isLocked ? "bg-[#EF4444]" : "bg-[#22C55E]"}`}
          />
          {isLocked ? "Out of range" : "In range"} • {distanceKm.toFixed(1)} km
        </span>
      </div>

      {/* Icon + title */}
      <div className="mt-8 flex flex-col items-center text-center">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl border"
          style={{
            backgroundColor: isLocked ? "#3A1E28" : PANEL_BG,
            borderColor: isLocked ? "#3A1E28" : "rgba(197,165,114,0.5)",
          }}
        >
          {isLocked ? (
            <Unplug className="h-6 w-6" style={{ color: "#F0616F" }} strokeWidth={2} />
          ) : (
            <LockKeyhole className="h-6 w-6" style={{ color: GOLD }} strokeWidth={2} />
          )}
        </div>

        <h2 className="mt-3 text-lg font-bold text-white">
          {isLocked ? "Passcode Locked" : "Your Door Passcode"}
        </h2>
        <p className="mt-1 text-xs" style={{ color: MUTED }}>
          {propertyName} • Keypad
        </p>
      </div>

      {/* Passcode panel */}
      <div
        className="mt-6 rounded-2xl border px-4 py-5"
        style={{
          backgroundColor: PANEL_BG,
          borderColor: isLocked ? PANEL_BORDER : "rgba(197,165,114,0.5)",
        }}
      >
        <p
          className="text-center text-[10px] font-semibold uppercase tracking-[0.15em]"
          style={{ color: MUTED }}
        >
          Access Passcode
        </p>

        <div className="mt-3">
          {isLocked ? (
            <PinEntry
              length={pinLength}
              value={pin}
              onChange={setPin}
              disabled={verifying}
              hasError={!!pinError}
            />
          ) : (
            <div className="flex items-center justify-center gap-2">
              {digits.map((digit, i) => (
                <span
                  key={i}
                  className="flex h-10 w-8 items-center justify-center rounded-lg text-base font-bold text-white"
                  style={{ backgroundColor: CODE_BOX_BG }}
                >
                  {digit}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3.5 flex items-center justify-center">
          {isLocked ? (
            pinError ? (
              <span className="text-[11px] font-medium text-[#F87171]">{pinError}</span>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-white/70"
                style={{ backgroundColor: CODE_BOX_BG }}
              >
                <LockKeyhole className="h-3 w-3" />
                Locked until in range
              </span>
            )
          ) : (
            <button
              onClick={onCopyCode}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold transition-opacity hover:opacity-80"
              style={{ color: GOLD }}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy code"}
            </button>
          )}
        </div>
      </div>

      {/* Stat row */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl px-3.5 py-3" style={{ backgroundColor: PANEL_BG }}>
          <p className="text-[10px]" style={{ color: MUTED }}>
            {isLocked ? "Distance" : "Valid until"}
          </p>
          <p className="mt-1 text-sm font-bold leading-snug text-white">
            {isLocked ? `${distanceKm.toFixed(1)} km away` : `Checkout • ${checkOutLabel}`}
          </p>
        </div>
        <div className="rounded-xl px-3.5 py-3" style={{ backgroundColor: PANEL_BG }}>
          <p className="text-[10px]" style={{ color: MUTED }}>
            {isLocked ? "Unlocks within" : "Code stays"}
          </p>
          <p className="mt-1 text-sm font-bold leading-snug text-white">
            {isLocked ? `${unlockRadiusKm} km` : "The same"}
          </p>
        </div>
      </div>

      {/* Info note */}
      <div className="mt-3 flex items-start gap-2 px-0.5">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: MUTED }} />
        <p className="text-[11px] leading-relaxed" style={{ color: MUTED }}>
          {isLocked
            ? `The code appears automatically once you're within ${unlockRadiusKm} km of the property. Head over — it won't change until you check out.`
            : `Revealed because you're within ${unlockRadiusKm} km of the property. Enter it on the door keypad — it won't change until you check out.`}
        </p>
      </div>

      {isLocked && (
        <button
          onClick={() => onSubmitCode(pin)}
          disabled={!isPinComplete || verifying}
          className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-[#151B27] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          style={{ backgroundColor: GOLD }}
        >
          {verifying && <Loader2 className="h-4 w-4 animate-spin" />}
          {verifying ? "Verifying…" : "Get Directions"}
        </button>
      )}

      <p className={`text-center text-[11px] ${isLocked ? "mt-3" : "mt-6"}`} style={{ color: MUTED }}>
        Check-in: {checkInLabel} • Check-out: {checkOutLabel}
      </p>
    </div>
  );
}

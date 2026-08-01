"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { CalendarClock, CalendarX, MapPin, LockKeyhole, AlertTriangle } from "lucide-react";
import Button from "@/src/components/ui/Button";

export interface DoorAccessAlertAction {
  label: string;
  onClick: () => void;
  /** "secondary" renders as an outline button; anything else renders solid (Sahely primary navy). */
  variant?: "primary" | "secondary";
}

export interface DoorAccessAlertInfoItem {
  label: string;
  value: string;
}

export interface DoorAccessAlertDialogProps {
  open: boolean;
  onClose: () => void;
  icon: LucideIcon;
  title: string;
  description: string;
  /** Omit entirely (don't pass an empty/placeholder array) when no real value exists for a row. */
  info?: DoorAccessAlertInfoItem[];
  actions: DoorAccessAlertAction[];
}

/**
 * The one reusable Door Access alert surface — every scenario (too early,
 * booking ended, out of range, smart lock unavailable, generic error) reuses
 * this exact component, only varying icon/title/description/info/actions via
 * buildDoorAccessAlertContent below. Never build a second, one-off modal for
 * a new Door Access case — extend the preset builder instead.
 */
export function DoorAccessAlertDialog({
  open,
  onClose,
  icon: Icon,
  title,
  description,
  info,
  actions,
}: DoorAccessAlertDialogProps) {
  const [entered, setEntered] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setEntered(false);
      return;
    }
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1B2A41]/50 backdrop-blur-sm transition-opacity duration-200 ${
        entered ? "opacity-100" : "opacity-0"
      }`}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="door-access-alert-title"
        aria-describedby="door-access-alert-description"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm rounded-[24px] bg-white shadow-2xl border border-[#EDEBE6] px-6 py-7 flex flex-col items-center text-center transition-all duration-200 ${
          entered ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F5F0E8]">
          <Icon className="h-7 w-7 text-[#1B2A41]" strokeWidth={1.75} />
        </div>

        <h2 id="door-access-alert-title" className="mt-5 text-xl font-bold text-[#1A1A1A]">
          {title}
        </h2>
        <p
          id="door-access-alert-description"
          className="mt-2 text-[15px] leading-relaxed text-[#5E6470]"
        >
          {description}
        </p>

        {info && info.length > 0 && (
          <div className="mt-4 w-full rounded-2xl border border-[#EDEBE6] bg-[#FAFAF8] px-4 py-3 flex flex-col gap-2">
            {info.map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <span className="text-[#9CA3AF]">{item.label}</span>
                <span className="font-semibold text-[#1A1A1A]">{item.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className={`mt-6 flex w-full gap-3 ${actions.length === 1 ? "flex-col" : "flex-row"}`}>
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant === "secondary" ? "secondary" : "dark"}
              onClick={action.onClick}
              className={actions.length === 1 ? "w-full" : "flex-1"}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export type DoorAccessAlertVariant =
  | "too-early"
  | "booking-ended"
  | "outside-range"
  | "lock-unavailable"
  | "generic-error";

export interface DoorAccessAlertBookingInfo {
  checkInDateLabel?: string;
  checkInTimeLabel?: string;
  checkOutDateLabel?: string;
  checkOutTimeLabel?: string;
}

export interface DoorAccessAlertContent {
  icon: LucideIcon;
  title: string;
  description: string;
  info?: DoorAccessAlertInfoItem[];
}

/**
 * Single source of copy/icon/info for every Door Access alert variant.
 * `overrideDescription` lets a caller show the backend's own real error
 * message verbatim (e.g. the generic-error/outside-range/lock-unavailable
 * cases, whose exact wording only the backend knows) instead of the default
 * copy below — the description is never fabricated, only ever the real
 * backend text or this static, generic copy.
 */
export function buildDoorAccessAlertContent(
  variant: DoorAccessAlertVariant,
  bookingInfo?: DoorAccessAlertBookingInfo,
  overrideDescription?: string
): DoorAccessAlertContent {
  switch (variant) {
    case "too-early": {
      const info: DoorAccessAlertInfoItem[] = [];
      if (bookingInfo?.checkInDateLabel) {
        info.push({ label: "Check-in Date", value: bookingInfo.checkInDateLabel });
      }
      if (bookingInfo?.checkInTimeLabel) {
        info.push({ label: "Check-in Time", value: bookingInfo.checkInTimeLabel });
      }
      return {
        icon: CalendarClock,
        title: "Door access isn't available yet",
        description:
          overrideDescription ||
          "Your stay hasn't started yet. Door access will become available at your scheduled check-in time.",
        info: info.length > 0 ? info : undefined,
      };
    }
    case "booking-ended": {
      const info: DoorAccessAlertInfoItem[] = [];
      if (bookingInfo?.checkInDateLabel) {
        info.push({ label: "Check-in", value: bookingInfo.checkInDateLabel });
      }
      if (bookingInfo?.checkOutDateLabel) {
        info.push({ label: "Check-out Date", value: bookingInfo.checkOutDateLabel });
      }
      if (bookingInfo?.checkOutTimeLabel) {
        info.push({ label: "Check-out Time", value: bookingInfo.checkOutTimeLabel });
      }
      return {
        icon: CalendarX,
        title: "Booking has ended",
        description:
          overrideDescription || "Your stay has already ended, so door access is no longer available.",
        info: info.length > 0 ? info : undefined,
      };
    }
    case "outside-range":
      return {
        icon: MapPin,
        title: "Move closer to the property",
        description: overrideDescription || "You need to be near the property before unlocking the door.",
      };
    case "lock-unavailable":
      return {
        icon: LockKeyhole,
        title: "Smart Lock unavailable",
        description: overrideDescription || "This property doesn't support Smart Lock yet.",
      };
    case "generic-error":
    default:
      return {
        icon: AlertTriangle,
        title: "Something went wrong",
        description: overrideDescription || "We couldn't complete your request right now. Please try again.",
      };
  }
}

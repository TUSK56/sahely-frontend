"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { MapPin } from "lucide-react";
import { useSearchSuggestions } from "@/src/features/hooks/useSearchSuggestions";
import { getSuggestionLabel } from "@/src/types/search";

const POPULAR_DESTINATIONS = ["Marassi", "Hacienda Bay", "Azure Coast"];

export interface LocationPickerProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (location: string) => void;
  placeholder?: string;
  className?: string;
}

export function LocationPicker({
  value,
  onChange,
  onSelect,
  placeholder = "Where to?",
  className = "text-[13px] font-medium text-[#1A1A1A] outline-none placeholder-[#5E6470]/60 bg-transparent w-full font-sans",
}: LocationPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  const { suggestions, isLoading } = useSearchSuggestions(value);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const updatePos = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setPos({
          top: rect.bottom + 8,
          left: rect.left,
          width: rect.width,
        });
      }
    };

    updatePos();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideContainer = containerRef.current && containerRef.current.contains(target);
      const insideDropdown = dropdownRef.current && dropdownRef.current.contains(target);
      if (!insideContainer && !insideDropdown) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", updatePos);
    window.addEventListener("scroll", updatePos, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", updatePos);
      window.removeEventListener("scroll", updatePos, true);
    };
  }, [isOpen]);

  const handleSelect = (location: string) => {
    onSelect(location);
    setIsOpen(false);
  };

  const trimmedQuery = value.trim();
  const validSuggestionLabels = suggestions
    .map(getSuggestionLabel)
    .filter((label) => label.trim().length > 0);

  const showLiveSuggestions = trimmedQuery.length > 0 && validSuggestionLabels.length > 0;

  const dropdownContent = isOpen && mounted && pos ? (
    <div
      ref={dropdownRef}
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        width: pos.width,
      }}
      className="z-50 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
    >
      {isLoading ? (
        <div className="px-4 py-3 text-sm text-[#5E6470]">Searching…</div>
      ) : showLiveSuggestions ? (
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5E6470] px-4 pt-3 pb-1">
            Suggestions
          </p>
          <ul>
            {validSuggestionLabels.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(label)}
                  className="w-full px-4 py-2.5 flex items-center gap-2.5 cursor-pointer hover:bg-gray-50 transition-colors text-left"
                >
                  <MapPin className="w-4 h-4 text-[#C5A572] shrink-0" />
                  <span className="text-[13px] font-medium text-[#1A1A1A] truncate">
                    {label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5E6470] px-4 pt-3 pb-1">
            Popular destinations
          </p>
          <ul>
            {POPULAR_DESTINATIONS.map((loc) => (
              <li key={loc}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(loc)}
                  className="w-full px-4 py-2.5 flex items-center gap-2.5 cursor-pointer hover:bg-gray-50 transition-colors text-left"
                >
                  <MapPin className="w-4 h-4 text-[#C5A572] shrink-0" />
                  <span className="text-[13px] font-medium text-[#1A1A1A] truncate">
                    {loc}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  ) : null;

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 150)}
        className={className}
      />

      {mounted && pos && dropdownContent ? createPortal(dropdownContent, document.body) : null}
    </div>
  );
}

export default LocationPicker;

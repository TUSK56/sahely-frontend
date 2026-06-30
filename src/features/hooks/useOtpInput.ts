"use client";

import { useState, useRef, KeyboardEvent, ClipboardEvent } from "react";

interface UseOtpInputOptions {
  length?: number;
  onDigitChange?: () => void;
}

export function useOtpInput({ length = 6, onDigitChange }: UseOtpInputOptions = {}) {
  const [code, setCode] = useState<string[]>(Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    onDigitChange?.();
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    if (value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    const newCode = Array(length).fill("");
    pasted.split("").forEach((char, i) => { newCode[i] = char; });
    setCode(newCode);
    inputRefs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  const reset = () => setCode(Array(length).fill(""));

  return {
    code,
    setCode,
    inputRefs,
    handleChange,
    handleKeyDown,
    handlePaste,
    reset,
    fullCode: code.join(""),
    isComplete: code.join("").length === length,
  };
}

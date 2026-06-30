"use client";

import { useState, useEffect } from "react";

export function useCountdown(initialSeconds: number) {
  const [countdown, setCountdown] = useState(initialSeconds);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const reset = (seconds?: number) => setCountdown(seconds ?? initialSeconds);

  return { countdown, isFinished: countdown <= 0, reset };
}

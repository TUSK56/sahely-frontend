"use client";

import { motion } from "framer-motion";
import { Wifi } from "lucide-react";

interface CardPreviewProps {
  cardNumber: string;
  holderName: string;
  expiry: string;
  cvv?: string;
  isFlipped?: boolean;
}

export default function CardPreview({
  cardNumber,
  holderName,
  expiry,
  cvv,
  isFlipped = false,
}: CardPreviewProps) {
  const displayNumber = cardNumber || "0000 0000 0000 0000";

  return (
    <div
      className="w-full max-w-sm mx-auto"
      style={{ perspective: "1200px" }}
    >
      <motion.div
  className="relative w-full aspect-[1.6/1]"
  style={{ transformStyle: "preserve-3d" }}
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0, rotateY: isFlipped ? 180 : 0 }}
  transition={{
    opacity: { duration: 0.4 },
    y: { duration: 0.4 },
    rotateY: { duration: 0.6, ease: "easeInOut" },
  }}
>
        
        <div
          className="absolute inset-0 rounded-2xl p-5 flex flex-col justify-between shadow-lg overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #1B2A41 0%, #263C5C 100%)",
            backfaceVisibility: "hidden",
          }}
        >
          <div className="flex items-start justify-between">
            <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#E9CD8F] to-[#C5A572]" />
            <Wifi className="w-5 h-5 text-white/50 rotate-90" />
          </div>

          <p className="text-white text-xl sm:text-2xl font-medium tracking-[0.15em] font-mono">
            {displayNumber}
          </p>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-white/40 text-[9px] font-semibold uppercase tracking-widest mb-1">
                Card Holder
              </p>
              <p className="text-white text-sm font-semibold uppercase">
                {holderName || "Toka Yaser"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-[9px] font-semibold uppercase tracking-widest mb-1">
                Valid Date
              </p>
              <p className="text-white text-sm font-semibold">{expiry || "04/28"}</p>
            </div>
          </div>
        </div>

        
        <div
          className="absolute inset-0 rounded-2xl shadow-lg overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #1B2A41 0%, #263C5C 100%)",
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="w-full h-10 bg-black mt-6" />
          <div className="px-5 mt-6 flex justify-end">
            <div className="bg-white/90 rounded px-3 py-2 min-w-[60px] text-right">
              <p className="text-[9px] text-gray-500 tracking-widest">CVV</p>
              <p className="font-mono text-sm text-gray-800 tracking-widest">
                {cvv || "•••"}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
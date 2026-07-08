"use client";

import { motion } from "framer-motion";
import { Lock } from "lucide-react";

interface PaymentStepHeaderProps {
  step: number;
  totalSteps: number;
  title: string;
  subtitle: string;
}

export default function PaymentStepHeader({
  step,
  totalSteps,
  title,
  subtitle,
}: PaymentStepHeaderProps) {
  const percent = Math.round((step / totalSteps) * 100);

  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-full flex items-center justify-between mb-2">
        <span className="text-[13px] font-semibold uppercase  text-[#5E6470]">
          Step {step} of {totalSteps}
        </span>
        <motion.span
          key={percent}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-[11px] font-semibold text-[#C5A572]"
        >
          {percent}% Complete
        </motion.span>
      </div>

      <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden mb-6">
        <motion.div
          className="h-full rounded-full bg-[#C5A572]"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-2xl font-bold text-[#1A1A1A] mb-1.5"
      >
        {title}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="text-sm text-[#5E6470] mb-5"
      >
        {subtitle}
      </motion.p>

      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="flex items-center gap-1.5 text-[#5E6470]">
          <Lock className="w-3.5 h-3.5" />
          <span className="text-[11px] font-medium">Encrypted</span>
        </div>

        <span className="w-1 h-1 rounded-full bg-[#EDEBE6]" />

        <span className="text-xs font-black italic tracking-tight text-[#1A1A6B]">
          VISA
        </span>

        <span className="w-1 h-1 rounded-full bg-[#EDEBE6]" />

        <span className="relative inline-flex items-center w-7 h-4">
          <span className="absolute left-0 w-4 h-4 rounded-full bg-[#EB001B] opacity-90" />
          <span className="absolute right-0 w-4 h-4 rounded-full bg-[#F79E1B] opacity-90" />
        </span>

        <span className="w-1 h-1 rounded-full bg-[#EDEBE6]" />

        <span className="text-[11px] text-[#5E6470]">Secured by Stripe</span>
      </div>
    </div>
  );
}
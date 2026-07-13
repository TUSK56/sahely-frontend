"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface PaymobIframeProps {
  clientSecret: string;
  onSuccess: (data?: unknown) => void;
  onError: (message: string) => void;
}


const PAYMOB_PUBLIC_KEY = process.env.NEXT_PUBLIC_PAYMOB_PUBLIC_KEY ?? "";

export default function PaymobIframe({ clientSecret, onSuccess, onError }: PaymobIframeProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (!event.origin.includes("paymob.com")) return;

      const data = event.data;

      if (data?.type === "TRANSACTION_SUCCESS" || data?.success === true) {
        onSuccess(data);
      }

      if (data?.type === "TRANSACTION_FAILED" || data?.success === false) {
        onError(data?.message ?? "Payment failed, please try again.");
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onSuccess, onError]);

  const iframeUrl = `https://accept.paymob.com/unifiedcheckout/?publicKey=${PAYMOB_PUBLIC_KEY}&clientSecret=${clientSecret}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full rounded-2xl overflow-hidden border border-[#EDEBE6] bg-white"
    >
      <iframe
        ref={iframeRef}
        src={iframeUrl}
        title="Paymob Secure Checkout"
        className="w-full min-h-[520px] border-0"
        allow="payment"
      />
    </motion.div>
  );
}
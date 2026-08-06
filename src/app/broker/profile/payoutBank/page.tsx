"use client";

import { useRouter } from "next/navigation";
import { Home, Info } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Button from "@/src/components/ui/Button";
import PayoutBankHeader from "./components/PayoutBankHeader";

export default function PayoutBankPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#F4EBE1]">
      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-10 max-w-full w-full mx-auto">
        <PayoutBankHeader onBack={() => router.back()} />

        <div className="w-full flex flex-col items-center mt-10">
          <div className="w-14 h-14 rounded-xl bg-[#1B2A41] flex items-center justify-center mb-4">
            <Home className="w-6 h-6 text-[#C5A572]" />
          </div>

          <p className="text-sm text-[#5E6470] text-center leading-relaxed mb-6 max-w-sm">
            There's no saved payout bank account. Your bank details are
            entered fresh each time you request a withdrawal, so nothing is
            stored here in advance.
          </p>

          <div className="w-full max-w-sm flex items-start gap-2.5 rounded-xl bg-[#FDFBF7] border border-[#EDE8E0] px-4 py-3.5 mb-8">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#C5A572]" />
            <span className="text-xs text-[#5E6470] leading-relaxed">
              You'll be asked for your bank name, account holder name, and
              account details directly on the Withdraw screen when you
              request a payout.
            </span>
          </div>

          <div className="w-full max-w-sm flex justify-center">
            <Button
              type="button"
              variant="dark"
              className="px-10"
              onClick={() => router.push("/broker/wallet")}
            >
              Go to Wallet
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
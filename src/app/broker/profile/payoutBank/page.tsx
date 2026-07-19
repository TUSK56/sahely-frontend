"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Lock } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Button from "@/src/components/ui/Button";
import PayoutBankHeader from "./components/PayoutBankHeader";
import BankField from "./components/BankField";

export default function PayoutBankPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
const [bankName, setBankName] = useState("");
const [accountHolderName, setAccountHolderName] = useState("");
const [accountNumber, setAccountNumber] = useState("");
const [iban, setIban] = useState("");
const [swift, setSwift] = useState("");
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => setIsSubmitting(false), 800);
  };

  return (
    <div className="min-h-screen bg-[#F4EBE1]">
      <Navbar bgColor="bg-[#F4EBE1]" />

      <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-10 max-w-full w-full mx-auto">
        <PayoutBankHeader onBack={() => router.back()} />

        <div className="w-full flex flex-col items-center mt-10">
          <div className="w-14 h-14 rounded-xl bg-[#1B2A41] flex items-center justify-center mb-4">
            <Home className="w-6 h-6 text-[#C5A572]" />
          </div>

          <p className="text-sm text-[#5E6470] text-center leading-relaxed mb-9">
            Where your earnings are paid out. Make sure
            <br />
            the name matches your verified ID.
          </p>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5 ">
        <BankField
  id="bank-name"
  label="Bank Name"
  value={bankName}
  onChange={setBankName}
  placeholder="CIB — Commercial International Bank"
/>

<BankField
  id="account-holder-name"
  label="Account holder name"
  value={accountHolderName}
  onChange={setAccountHolderName}
  placeholder="Toka Yasser"
/>

<BankField
  id="account-number"
  label="Bank account number"
  value={accountNumber}
  onChange={setAccountNumber}
  placeholder="100 0214 8821 0045"
/>

<BankField
  id="iban"
  label="IBAN"
  value={iban}
  onChange={setIban}
  placeholder="EG38 0019 0005 0000 0010 0214 8821"
/>

<BankField
  id="swift"
  label="SWIFT / BIC (optional)"
  value={swift}
  onChange={setSwift}
  placeholder="e.g. CIBEEGX"
/>
            <div className="flex items-start gap-2.5 rounded-xl bg-[#FDF8E9] border border-[#F5E6C4] px-4 py-3">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#D4AF37]" />
              <span className="text-xs text-amber-700 leading-relaxed ">
                Your bank details are encrypted and used only for payouts.
              </span>
            </div>

            <div className="w-full flex justify-center mt-2">
              <Button type="submit" variant="dark" isLoading={isSubmitting} className="px-16">
                Save Account
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

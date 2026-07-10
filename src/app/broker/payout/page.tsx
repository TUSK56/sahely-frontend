"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Lock } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import Button from "@/src/components/ui/Button";
import { ProfileProvider, useProfile } from "@/src/features/hooks/useProfile";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import BrokerPayoutHeader from "./components/BrokerPayoutHeader";
import BrokerBankField from "./components/BrokerBankField";

function BrokerPayoutContent() {
  const router = useRouter();
  const { profile, isLoading, error, refetch } = useProfile();
  const [initialized, setInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bankName, setBankName] = useState("CIB — Commercial International Bank");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("100 0214 8821 3046");
  const [iban, setIban] = useState("EG38 0019 0005 0000 0010 0214 8821");
  const [swift, setSwift] = useState("");

  useEffect(() => {
    if (profile && !initialized) {
      setAccountHolderName(
        [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
          profile.fullLegalName ||
          profile.email
      );
      setInitialized(true);
    }
  }, [profile, initialized]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => setIsSubmitting(false), 800);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <BrokerSidebar />

      <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pt-6 pb-10 max-w-full w-full">
          <BrokerPayoutHeader onBack={() => router.back()} />

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader size="lg" />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : (
            <div className="w-full flex flex-col items-center mt-10">
              <div className="w-14 h-14 rounded-xl bg-[#1B2A41] flex items-center justify-center mb-4">
                <Home className="w-6 h-6 text-[#C5A572]" />
              </div>

              <p className="text-sm text-[#5E6470] text-center leading-relaxed mb-9 max-w-md">
                Where your earnings are paid out. Make sure
                <br />
                the name matches your verified ID.
              </p>

              <form onSubmit={handleSubmit} className="w-full max-w-full flex flex-col gap-5">
                <BrokerBankField
                  id="bank-name"
                  label="Bank Name"
                  onChange={setBankName}
                  placeholder="CIB — Commercial International Bank"
                />

                <BrokerBankField
                  id="account-holder-name"
                  label="Account holder name"
                  onChange={setAccountHolderName}
                  placeholder="Toka Yasser"
                />

                <BrokerBankField
                  id="account-number"
                  label="Bank account number"
                  onChange={setAccountNumber}
                  placeholder="100 0214 8821 3046"
                />

                <BrokerBankField
                  id="iban"
                  label="IBAN"
                  onChange={setIban}
                  placeholder="EG38 0019 0005 0000 0010 0214 8821"
                />

                <BrokerBankField
                  id="swift"
                  label="SWIFT / BIC (optional)"
                  onChange={setSwift}
                  placeholder="e.g. CIBOEGCX"
                />

                <div className="flex items-start gap-2.5 rounded-xl bg-[#FDF8E9] border border-[#F5E6C4] px-4 py-3">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#D4AF37]" />
                  <span className="text-xs text-amber-700 leading-relaxed">
                    Your bank details are encrypted and used only for payouts.
                  </span>
                </div>

                <div className="max-w-sm w-full mx-auto flex items-center justify-center mt-2">
                  <Button type="submit" variant="dark" isLoading={isSubmitting} className="w-full">
                    Save Account
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function BrokerPayoutPage() {
  return (
    <ProfileProvider>
      <BrokerPayoutContent />
    </ProfileProvider>
  );
}

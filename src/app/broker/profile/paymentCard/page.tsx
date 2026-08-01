"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import PaymentStepHeader from "@/src/app/renter/profile/paymentMethod/components/PaymentStepHeader";
import LinkedCardsList from "@/src/app/renter/profile/paymentMethod/components/LinkedCardsList";
import { useSavedCards } from "@/src/features/hooks/useSavedCards";

export default function BrokerPaymentCardPage() {
const { cards: savedCards, isLoading, error, refetch, setDefault, isSettingDefault } = useSavedCards();
  const [removedCardIds, setRemovedCardIds] = useState<Set<string>>(new Set());
  const cards = savedCards.filter((card) => !removedCardIds.has(card.id));

  const handleRemoveCard = (id: string) => {
    setRemovedCardIds((prev) => new Set(prev).add(id));
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-2 max-w-full w-full mx-auto">
          <div className="max-w-full mx-auto flex flex-col gap-6">
            <PaymentStepHeader
              step={4}
              totalSteps={5}
              title="Saved Payment Cards"
              subtitle="Manage your saved cards."
            />

            <div className="flex items-start gap-3 bg-[#FDFBF7] border border-[#EDE8E0] rounded-2xl p-5 text-left">
              <CreditCard className="w-5 h-5 text-[#C5A572] shrink-0 mt-0.5" />
              <p className="text-xs text-[#5E6470] leading-relaxed">
                New payment cards are saved automatically during property booking checkout.
              </p>
            </div>

            <LinkedCardsList
              cards={cards}
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
              onRemove={handleRemoveCard}
              onSetDefault={setDefault}
              isSettingDefault={isSettingDefault}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
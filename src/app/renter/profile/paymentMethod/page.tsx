"use client";

import { useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import PaymentStepHeader from "./components/PaymentStepHeader";
import CardPreview from "./components/CardPreview";
import PaymentCardForm from "./components/PaymentCardForm";
import LinkedCardsList from "./components/LinkedCardsList";
import { useSavedCards } from "@/src/features/hooks/useSavedCards";

export default function PaymentMethodPage() {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCvvFocused, setIsCvvFocused] = useState(false);

  const {
    cards: savedCards,
    isLoading: isLoadingCards,
    error: cardsError,
    refetch: refetchCards,
  } = useSavedCards();
  const [removedCardIds, setRemovedCardIds] = useState<Set<string>>(new Set());
  const linkedCards = savedCards.filter((card) => !removedCardIds.has(card.id));

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => setIsSubmitting(false), 800);
  };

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
              title="Add Payment Card"
              subtitle="Required to book, refer, or manage properties."
            />

            <CardPreview
              cardNumber={cardNumber}
              holderName={name}
              expiry={expiry}
              cvv={cvv}
              isFlipped={isCvvFocused}
            />

            <div className="rounded-2xl border border-[#EDEBE6] p-5 sm:p-6">
              <PaymentCardForm
                cardNumber={cardNumber}
                expiry={expiry}
                cvv={cvv}
                name={name}
                onCardNumberChange={setCardNumber}
                onExpiryChange={setExpiry}
                onCvvChange={setCvv}
                onNameChange={setName}
                onCvvFocus={() => setIsCvvFocused(true)}
                onCvvBlur={() => setIsCvvFocused(false)}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
              />
            </div>

            <LinkedCardsList
              cards={linkedCards}
              isLoading={isLoadingCards}
              error={cardsError}
              onRetry={refetchCards}
              onRemove={handleRemoveCard}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

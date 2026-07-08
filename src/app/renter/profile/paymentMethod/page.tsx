"use client";

import { useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import PaymentStepHeader from "./components/PaymentStepHeader";
import CardPreview from "./components/CardPreview";
import PaymentCardForm from "./components/PaymentCardForm";
import LinkedCardsList, { LinkedCard } from "./components/LinkedCardsList";

const INITIAL_LINKED_CARDS: LinkedCard[] = [
  { id: "1", brand: "Visa Platinum", last4: "8241", accentClass: "bg-[#1B2A41]" },
  { id: "2", brand: "Mastercard World Elite", last4: "3390", accentClass: "bg-[#B8935A]" },
];

export default function PaymentMethodPage() {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [linkedCards, setLinkedCards] = useState(INITIAL_LINKED_CARDS);
  const [isCvvFocused, setIsCvvFocused] = useState(false);

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => setIsSubmitting(false), 800);
  };

  const handleRemoveCard = (id: string) => {
    setLinkedCards((cards) => cards.filter((card) => card.id !== id));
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

            <LinkedCardsList cards={linkedCards} onRemove={handleRemoveCard} />
          </div>
        </div>
      </main>
    </div>
  );
}
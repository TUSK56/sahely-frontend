"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import PaymentStepHeader from "@/src/app/renter/profile/paymentMethod/components/PaymentStepHeader";
import CardPreview from "@/src/app/renter/profile/paymentMethod/components/CardPreview";
import PaymobIframe from "@/src/app/renter/profile/paymentMethod/components/PaymobIframe";
import LinkedCardsList, { LinkedCard } from "@/src/app/renter/profile/paymentMethod/components/LinkedCardsList";
import { createPaymentIntent } from "@/src/app/renter/profile/paymentMethod/lib/paymentsApi";

const INITIAL_LINKED_CARDS: LinkedCard[] = [
  { id: "1", brand: "Visa Platinum", last4: "8241", accentClass: "bg-[#1B2A41]" },
  { id: "2", brand: "Mastercard World Elite", last4: "3390", accentClass: "bg-[#B8935A]" },
];

export default function OwnerPaymentCardPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? "";

  const [linkedCards, setLinkedCards] = useState(INITIAL_LINKED_CARDS);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartAddCard = async () => {
    setError(null);
    setIsCreatingIntent(true);
    try {
      const { client_secret } = await createPaymentIntent({
        booking_id: bookingId,
        currency: "EGP",
        save_card: true,
      });
      setClientSecret(client_secret);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsCreatingIntent(false);
    }
  };

  const handleUseSavedCard = async (savedCardId: string) => {
    setError(null);
    setIsCreatingIntent(true);
    try {
      const { client_secret } = await createPaymentIntent({
        booking_id: bookingId,
        currency: "EGP",
        save_card: false,
        saved_card_id: savedCardId,
      });
      setClientSecret(client_secret);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsCreatingIntent(false);
    }
  };

  const handleRemoveCard = (id: string) => {
    setLinkedCards((cards) => cards.filter((card) => card.id !== id));
  };

  const handlePaymentSuccess = () => {
    setClientSecret(null);
  };

  const handlePaymentError = (message: string) => {
    setError(message);
    setClientSecret(null);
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

            {/* Decorative only - Paymob's iframe owns the real card data */}
            <CardPreview cardNumber="" holderName="" expiry="" cvv="" isFlipped={false} />

            <div className="rounded-2xl border border-[#EDEBE6] p-5 sm:p-6">
              {error && (
                <p className="text-sm text-[#DC2626] text-center mb-4">{error}</p>
              )}

              {!clientSecret ? (
                <button
                  onClick={handleStartAddCard}
                  disabled={isCreatingIntent || !bookingId}
                  className="w-full py-3 rounded-full bg-[#1B2A41] text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
                >
                  {isCreatingIntent ? "Preparing..." : "Continue to Secure Payment"}
                </button>
              ) : (
                <PaymobIframe
                  clientSecret={clientSecret}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              )}
            </div>

            <LinkedCardsList
              cards={linkedCards}
              onRemove={handleRemoveCard}
              onAddNew={handleStartAddCard}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

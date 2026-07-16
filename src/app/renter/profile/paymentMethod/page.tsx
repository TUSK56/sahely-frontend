"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import PaymentStepHeader from "./components/PaymentStepHeader";
import CardPreview from "./components/CardPreview";
import PaymobIframe from "./components/PaymobIframe";
import LinkedCardsList from "./components/LinkedCardsList";
import { useSavedCards } from "@/src/features/hooks/useSavedCards";
import { createPaymentIntent } from "./lib/paymentsApi";

function PaymentMethodPageContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? "";

  const {
    cards: savedCards,
    isLoading: isLoadingCards,
    error: cardsError,
    refetch: refetchCards,
  } = useSavedCards();
  const [removedCardIds, setRemovedCardIds] = useState<Set<string>>(new Set());
  const linkedCards = savedCards.filter((card) => !removedCardIds.has(card.id));

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [intentError, setIntentError] = useState<string | null>(null);

  // Paymob only tokenizes a card as a side effect of a real checkout tied to
  // a booking (`POST /payments/intents` requires `booking_id`) — there's no
  // "save a card with no purchase" endpoint on this backend, so this page
  // needs an active booking in context to create a real card.
  const handleStartAddCard = async () => {
    if (!bookingId) {
      setIntentError(
        "Adding a card requires an active booking. Please start from checkout on a property you're booking."
      );
      return;
    }
    setIntentError(null);
    setIsCreatingIntent(true);
    try {
      const { client_secret } = await createPaymentIntent({
        booking_id: bookingId,
        currency: "EGP",
        save_card: true,
      });
      setClientSecret(client_secret);
    } catch (err) {
      setIntentError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsCreatingIntent(false);
    }
  };

  const handleRemoveCard = (id: string) => {
    setRemovedCardIds((prev) => new Set(prev).add(id));
  };

  const handlePaymentSuccess = () => {
    setClientSecret(null);
    refetchCards();
  };

  const handlePaymentError = (message: string) => {
    setIntentError(message);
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

            {/* Decorative only — Paymob's iframe owns the real card data */}
            <CardPreview cardNumber="" holderName="" expiry="" cvv="" isFlipped={false} />

            <div className="rounded-2xl border border-[#EDEBE6] p-5 sm:p-6">
              {intentError && (
                <p className="text-sm text-[#DC2626] text-center mb-4">{intentError}</p>
              )}

              {!clientSecret ? (
                <button
                  onClick={handleStartAddCard}
                  disabled={isCreatingIntent}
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
              isLoading={isLoadingCards}
              error={cardsError}
              onRetry={refetchCards}
              onRemove={handleRemoveCard}
              onAddNew={handleStartAddCard}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PaymentMethodPage() {
  return (
    <Suspense fallback={null}>
      <PaymentMethodPageContent />
    </Suspense>
  );
}

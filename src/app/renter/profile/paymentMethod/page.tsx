"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import PaymentStepHeader from "./components/PaymentStepHeader";
import CardPreview from "./components/CardPreview";
import PaymobIframe from "./components/PaymobIframe";
import LinkedCardsList from "./components/LinkedCardsList";
import { createPaymentIntent } from "./lib/paymentsApi";
import { useSavedCards } from "@/src/features/hooks/useSavedCards";

export default function PaymentMethodPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? undefined;
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const {
    cards,
    isLoading,
    error: cardsError,
    refetch,
    removeCard,
    isRemoving,
    removeError,
  } = useSavedCards();

  const handleStartAddCard = async () => {
    setPageError(null);
    setIsCreatingIntent(true);

    try {
      const { client_secret } = await createPaymentIntent({
        ...(bookingId ? { booking_id: bookingId } : {}),
        currency: "EGP",
        save_card: true,
      });
      setClientSecret(client_secret);
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Unable to prepare secure card entry. Please try again."
      );
    } finally {
      setIsCreatingIntent(false);
    }
  };

  const handlePaymentSuccess = () => {
    setClientSecret(null);
    refetch();
  };

  const handlePaymentError = (message: string) => {
    setPageError(message);
    setClientSecret(null);
  };

  const handleRemoveCard = async (cardId: string) => {
    const removed = await removeCard(cardId);
    if (!removed) setPageError("Unable to remove this card. Please try again.");
  };

  const error = pageError ?? removeError;

  return (
    <div className="min-h-screen flex bg-[#F4EBE1]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="w-full px-4 sm:px-8 pt-8 pb-16">
          <div className="flex flex-col gap-6">
            <PaymentStepHeader
              step={4}
              totalSteps={5}
              title="Payment Methods"
              subtitle="Securely manage the cards you use to book your stays."
            />

            <CardPreview cardNumber="" holderName="" expiry="" cvv="" isFlipped={false} />

            <div className="rounded-2xl border border-[#EDEBE6] bg-white p-5 sm:p-6">
              {error && (
                <p className="mb-4 text-center text-sm text-[#DC2626]">{error}</p>
              )}

              {!clientSecret ? (
                <button
                  type="button"
                  onClick={handleStartAddCard}
                  disabled={isCreatingIntent}
                  className="w-full rounded-full bg-[#1B2A41] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#263a58] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCreatingIntent ? "Preparing secure payment..." : "Add a payment card"}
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
              cards={cards}
              isLoading={isLoading}
              error={cardsError}
              onRetry={refetch}
              onRemove={handleRemoveCard}
              onAddNew={handleStartAddCard}
            />

            {isRemoving && (
              <p className="text-center text-sm text-[#5E6470]">Removing card...</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
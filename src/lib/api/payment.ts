import { apiFetch } from "./client";
import type {
  GetSavedCardsResponse,
  PayWithWalletResponse,
  RawSavedCard,
  SavedCard,
  SaveCardTokenPayload,
  SaveCardTokenResponse,
  CurrencyRatesResponse,
} from "@/src/types/payment";

export async function getCurrencyRates(): Promise<CurrencyRatesResponse> {
  return apiFetch<CurrencyRatesResponse>("/payments/currency/rates", {
    method: "GET",
    auth: false,
  });
}

function extractLast4(card: RawSavedCard): string {
  if (card.last4) return card.last4;
  const masked = card.maskedPan ?? card.masked_pan ?? "";
  return masked.replace(/\D/g, "").slice(-4);
}

function normalizeSavedCard(card: RawSavedCard): SavedCard {
  return {
    id: String(card.id),
    brand: card.brand ?? card.cardSubtype ?? card.card_subtype ?? "Card",
    last4: extractLast4(card),
    maskedPan: card.maskedPan ?? card.masked_pan,
    isDefault: card.isDefault ?? card.is_default ?? false,
    createdAt: card.createdAt ?? card.created_at,
  };
}

export async function getSavedCards(): Promise<SavedCard[]> {
  const res = await apiFetch<GetSavedCardsResponse>("/payments/cards", {
    method: "GET",
  });
  const items = res?.data?.items ?? [];
  return items.map(normalizeSavedCard);
}

export async function saveCardToken(payload: SaveCardTokenPayload): Promise<SavedCard> {
  const res = await apiFetch<SaveCardTokenResponse>("/payments/cards", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeSavedCard(res.data);
}
export async function deleteSavedCard(cardId: string): Promise<void> {
  await apiFetch<void>(`/payments/cards/${cardId}`, {
    method: "DELETE",
  });
}
/**
 * `POST /bookings` only creates a payment HOLD — the backend's
 * payment-hold-expiry cron cancels it if no payment is ever taken (confirmed
 * live via this API's own OpenAPI spec: "[TEST ONLY] Run the
 * payment-hold-expiry cron logic now"). This settles that hold from the
 * renter's wallet balance so the booking is actually confirmed instead of
 * silently expiring — must be called right after a successful create.
 */
export async function payWithWallet(bookingId: string): Promise<PayWithWalletResponse> {
  return apiFetch<PayWithWalletResponse>("/payments/wallet-pay", {
    method: "POST",
    body: JSON.stringify({ booking_id: bookingId }),
  });
}
// Confirmed live: PATCH /payments/cards/:cardId/default — no request body.
// Backend atomically unsets the previous default and sets this one; response
// is a minimal confirmation, not the full card/list, so callers must refetch.
export async function setDefaultCard(cardId: string): Promise<void> {
  await apiFetch<{ id: string; is_default: boolean }>(`/payments/cards/${cardId}/default`, {
    method: "PATCH",
  });
}
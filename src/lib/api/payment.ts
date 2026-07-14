import { apiFetch } from "./client";
import type {
  GetSavedCardsResponse,
  RawSavedCard,
  SavedCard,
  SaveCardTokenPayload,
  SaveCardTokenResponse,
} from "@/src/types/payment";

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

export async function deleteSavedCard(cardId: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/payments/cards/${encodeURIComponent(cardId)}`, {
    method: "DELETE",
  });
}
export async function saveCardToken(payload: SaveCardTokenPayload): Promise<SavedCard> {
  const res = await apiFetch<SaveCardTokenResponse>("/payments/cards", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeSavedCard(res.data);
}

export interface SavedCard {
  id: string;
  brand: string;
  last4: string;
  maskedPan?: string;
  isDefault?: boolean;
  createdAt?: string;
}

/**
 * Raw card shape as it may arrive from Paymob/the backend — field naming
 * hasn't been pinned down against a live schema yet, so both casings are
 * accepted and normalized by `getSavedCards`.
 */
export interface RawSavedCard {
  id: string | number;
  token?: string;
  brand?: string;
  card_subtype?: string;
  cardSubtype?: string;
  masked_pan?: string;
  maskedPan?: string;
  last4?: string;
  is_default?: boolean;
  isDefault?: boolean;
  created_at?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface SavedCardsData {
  items: RawSavedCard[];
}

export interface GetSavedCardsResponse {
  success: boolean;
  data: SavedCardsData;
}

export interface SaveCardTokenPayload {
  paymob_card_token: string;
  brand: string;
  last4: string;
  expiry: string;
  holder_name: string;
}

export interface SaveCardTokenResponse {
  success: boolean;
  data: RawSavedCard;
}

export interface PayWithWalletResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

export interface CurrencyRatesResponse {
  base: string;
  rates: Record<string, number>;
}

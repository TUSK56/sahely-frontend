// src/app/renter/profile/paymentMethod/lib/paymentsApi.ts

import { apiFetch } from "@/src/lib/api/client";

export interface CreatePaymentIntentPayload {
  booking_id?: string;
  currency: "EGP";
  save_card: boolean;
  saved_card_id?: string;
}


export interface CreatePaymentIntentData {
  client_secret: string;
  intention_id?: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export async function createPaymentIntent(
  payload: CreatePaymentIntentPayload
): Promise<CreatePaymentIntentData> {
  const result = await apiFetch<ApiEnvelope<CreatePaymentIntentData>>(
    "/payments/intents",
    {
      method: "POST",
      body: JSON.stringify(payload),
      auth: true,
    }
  );

  return result.data;
}
import { apiFetch } from "./client";
import type {
  ApiWallet,
  ApiWalletDashboard,
  ApiWithdrawal,
  CreateTopUpPayload,
  CreateTopUpResponse,
  CreateWithdrawalPayload,
  CreateWithdrawalResponse,
  GetMyWalletResponse,
  GetMyWalletTransactionsResponse,
  GetWalletDashboardResponse,
  WalletTransactionsPage,
} from "@/src/types/walletApi";

export async function getMyWallet(): Promise<ApiWallet> {
  const res = await apiFetch<GetMyWalletResponse>("/wallets/me", { method: "GET" });
  return res.data;
}

export async function getWalletDashboard(): Promise<ApiWalletDashboard> {
  const res = await apiFetch<GetWalletDashboardResponse>("/wallets/me/dashboard", {
    method: "GET",
  });
  return res.data;
}

export async function getMyWalletTransactions(
  params: { page?: number; limit?: number } = {}
): Promise<WalletTransactionsPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const query = new URLSearchParams({ page: String(page), limit: String(limit) }).toString();

  const res = await apiFetch<GetMyWalletTransactionsResponse>(
    `/wallets/me/transactions?${query}`,
    { method: "GET" }
  );

  return {
    items: res.data.data,
    total: res.data.total,
    page: res.data.page,
    limit: res.data.limit,
  };
}

export async function createWithdrawal(payload: CreateWithdrawalPayload): Promise<ApiWithdrawal> {
  const res = await apiFetch<CreateWithdrawalResponse>("/wallets/me/withdrawals", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}
// The response is NOT wrapped in { success, data } — the funding intent
// fields (checkout_url, client_secret, etc.) are returned directly at the
// top level per the confirmed backend contract.
export async function createTopUp(payload: CreateTopUpPayload): Promise<CreateTopUpResponse> {
  return apiFetch<CreateTopUpResponse>("/payments/top-up", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
import { apiFetch } from "./client";
import type {
  ApiWallet,
  ApiWalletDashboard,
  ApiWithdrawal,
  CreateWithdrawalPayload,
  CreateWithdrawalResponse,
  GetMyWalletResponse,
  GetMyWalletTransactionsResponse,
  GetWalletDashboardResponse,
  WalletTransactionsPage,
} from "@/src/types/walletApi";

export async function getMyWallet(): Promise<ApiWallet> {
  const res = await apiFetch<GetMyWalletResponse>("/wallets/me", { method: "GET" });
  console.log("[wallet-debug][lib/api/wallet] getMyWallet raw response", res);
  return res.data;
}

export async function getWalletDashboard(): Promise<ApiWalletDashboard> {
  const res = await apiFetch<GetWalletDashboardResponse>("/wallets/me/dashboard", {
    method: "GET",
  });
  console.log("[wallet-debug][lib/api/wallet] getWalletDashboard raw response", res);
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
  console.log("[wallet-debug][lib/api/wallet] getMyWalletTransactions raw response", res);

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

import { apiFetch } from "@/src/lib/api/client";
import type { GetPortfolioDashboardResponse, PortfolioDashboardData } from "@/src/types/ownerPortfolio";

export async function getOwnerPortfolioDashboard(range?: string): Promise<PortfolioDashboardData> {
  const queryParams = range ? `?range=${encodeURIComponent(range)}` : "";
  const res = await apiFetch<GetPortfolioDashboardResponse>(`/properties/mine/portfolio/dashboard${queryParams}`, {
    method: "GET",
  });
  return res.data;
}

import { apiFetch } from "@/src/lib/api/client";
import type { GetPortfolioDashboardResponse, PortfolioDashboardData } from "@/src/types/ownerPortfolio";

export async function getOwnerPortfolioDashboard(): Promise<PortfolioDashboardData> {
  const res = await apiFetch<GetPortfolioDashboardResponse>("/properties/mine/portfolio/dashboard", {
    method: "GET",
  });
  return res.data;
}

import { useCallback, useEffect, useState } from "react";
import { getOwnerPortfolioDashboard } from "@/src/services/ownerPortfolioService";
import {
  mapPortfolioDashboard,
  type PortfolioDashboardView,
} from "@/src/app/owner/Portfolio/data/mapPortfolioDashboard";
import type { TimeRange } from "@/src/app/owner/Portfolio/data/types";

export function useOwnerPortfolioDashboard(range: TimeRange = "yearly") {
  const [view, setView] = useState<PortfolioDashboardView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getOwnerPortfolioDashboard(range);
      setView(mapPortfolioDashboard(data));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load the portfolio dashboard");
    } finally {
      setIsLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return { view, isLoading, error, refetch: fetchDashboard };
}

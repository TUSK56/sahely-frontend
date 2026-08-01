"use client";

import { useCallback, useEffect, useState } from "react";
import { getBrokerCommissions, getBrokerDashboard, getBrokerEarningWindows, getBrokerPerks, getBrokerProfile, getBrokerProperties, getBrokerTier, type BrokerCommission, type BrokerDashboard, type BrokerPerk, type BrokerProfile, type BrokerProperty, type BrokerTier, updateBrokerProfile } from "@/src/lib/api/broker";

function useResource<T>(load: () => Promise<T>) {
  const [value, setValue] = useState<T | null>(null); const [isLoading, setIsLoading] = useState(true); const [error, setError] = useState<string | null>(null); const [version, setVersion] = useState(0);
  useEffect(() => { let active = true; void Promise.resolve().then(() => load()).then((data) => active && setValue(data)).catch((err) => active && setError(err instanceof Error ? err.message : "Unable to load broker data.")).finally(() => active && setIsLoading(false)); return () => { active = false; }; }, [load, version]);
  return { value, isLoading, error, refetch: useCallback(() => { setError(null); setVersion((v) => v + 1); }, []) };
}
export const useBrokerProfile = () => { const resource = useResource<BrokerProfile>(getBrokerProfile); return { ...resource, profile: resource.value, update: async (payload: { company_name: string; bio: string }) => { const profile = await updateBrokerProfile(payload); resource.refetch(); return profile; } }; };
export const useBrokerProperties = () => { const resource = useResource<BrokerProperty[]>(getBrokerProperties); return { ...resource, properties: resource.value ?? [] }; };
export const useBrokerCommissions = () => { const resource = useResource<BrokerCommission[]>(getBrokerCommissions); return { ...resource, commissions: resource.value ?? [] }; };
export const useBrokerTier = () => { const resource = useResource<BrokerTier>(getBrokerTier); return { ...resource, tier: resource.value }; };
export const useBrokerDashboard = () => { const resource = useResource<BrokerDashboard>(getBrokerDashboard); return { ...resource, dashboard: resource.value }; };
export const useBrokerPerks = () => { const resource = useResource<BrokerPerk[]>(getBrokerPerks); return { ...resource, perks: resource.value ?? [] }; };
export const useBrokerEarningWindows = () => useResource<unknown>(getBrokerEarningWindows);

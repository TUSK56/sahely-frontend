import { useEffect, useState, useCallback } from "react";
import { getMyProperties, deleteProperty } from "@/src/services/ownerPropertyService";
import type { OwnerProperty, OwnerPropertyStatus } from "@/src/types/ownerProperty";

export function useOwnerProperties() {
  const [properties, setProperties] = useState<OwnerProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyProperties();
      setProperties(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load properties");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const removeProperty = useCallback(async (propertyId: string) => {
    await deleteProperty(propertyId);
    await fetchProperties();
  }, [fetchProperties]);

  const patchPropertyStatus = useCallback((propertyId: string, status: OwnerPropertyStatus) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, status } : p))
    );
  }, []);

  return {
    properties,
    isLoading,
    error,
    refetch: fetchProperties,
    removeProperty,
    patchPropertyStatus,
  };
}

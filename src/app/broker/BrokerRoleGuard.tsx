"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { useProfile } from "@/src/features/hooks/useProfile";

export default function BrokerRoleGuard({ children }: { children: React.ReactNode }) {
  const { profile, isLoading, error, refetch } = useProfile();
  const router = useRouter();
  const isBroker = profile?.role?.toLowerCase() === "broker";

  useEffect(() => {
    if (!isLoading && !error && profile && !isBroker) router.replace("/welcome");
  }, [error, isBroker, isLoading, profile, router]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8]"><Loader size="lg" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8] px-4"><ErrorState message={error} onRetry={refetch} /></div>;
  if (!isBroker) return <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8]"><Loader size="lg" /></div>;
  return <>{children}</>;
}

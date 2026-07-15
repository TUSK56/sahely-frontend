"use client";

import { useRouter } from "next/navigation";
import { LayoutDashboard, Landmark } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import SettingsListCard from "@/src/app/renter/profile/components/SettingsListCard";
import { ReferralCodeBar } from "@/src/app/broker/portfolio/components/ReferralCodeBar";
import { useBrokerProfile, useBrokerTier } from "@/src/features/hooks/useBrokerData";
import BrokerProfileHeaderCard from "./components/BrokerProfileHeaderCard";
import { BrokerTierProgressBanner } from "./components/BrokerTierProgressBanner";

export default function BrokerProfilePage() {
  const router = useRouter(); const profile = useBrokerProfile(); const tier = useBrokerTier();
  const isLoading = profile.isLoading || tier.isLoading; const error = profile.error || tier.error;
  return <div className="min-h-screen flex bg-[#F5F0E8]"><BrokerSidebar /><main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]"><Navbar /><div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5">
    {isLoading ? <div className="flex justify-center py-20"><Loader size="lg" /></div> : error || !profile.profile ? <ErrorState message={error || "Unable to load broker profile."} onRetry={() => { profile.refetch(); tier.refetch(); }} /> : <div className="flex flex-col gap-4">
      <BrokerProfileHeaderCard name={profile.profile.displayName || profile.profile.companyName || "Broker"} avatarUrl={profile.profile.avatarUrl || "/images/profileInfo.jpg"} email={profile.profile.email} tierLabel={tier.tier ? `${tier.tier.name} Broker` : "Broker"} onEditProfile={() => router.push("/broker/profile/editbio")} />
      {tier.tier && <BrokerTierProgressBanner tier={tier.tier} />}
      <button type="button" onClick={() => router.push("/broker/dashboard")} className="flex items-center gap-3 rounded-2xl bg-white p-5 text-left"><LayoutDashboard className="text-[#C5A572]" /><span><span className="block font-semibold">Manage dashboard</span><span className="text-xs text-[#6B7280]">Tier, commissions and portfolio</span></span></button>
      <div className="rounded-2xl border-2 border-dashed border-[#ECC15F80] p-5"><ReferralCodeBar codeClassName="text-[#ECC15F]" /></div>
      <SettingsListCard items={[{ Icon: Landmark, label: "Payout bank", value: "Coming soon", valueClassName: "text-[#8A8D98]", onClick: () => router.push("/broker/payout") }]} />
    </div>}
  </div></main></div>;
}

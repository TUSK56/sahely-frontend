"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Zap,
  Star,
  Landmark,
  Bell,
  Lock,
  Globe,
  DollarSign,
  CreditCard,
  Building2,
} from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { ProfileProvider, useProfile } from "@/src/features/hooks/useProfile";
import { useBrokerWallet } from "@/src/features/hooks/useBrokerWallet";
import { useReviews } from "@/src/features/hooks/useReviews";
import { useMawsemProfile } from "@/src/features/hooks/useMawsemProfile";
import { useMawsemLevels } from "@/src/features/hooks/useMawsemLevels";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import MembershipBanner from "@/src/app/renter/profile/components/MembershipBanner";
import SettingsListCard from "@/src/app/renter/profile/components/SettingsListCard";
import { ReferralCodeBar } from "@/src/app/broker/portfolio/components/ReferralCodeBar";
import BrokerProfileHeaderCard from "./components/BrokerProfileHeaderCard";
import { BrokerTierProgressBanner } from "./components/BrokerTierProgressBanner";
import CurrencyModal from "./components/Currency";
import { useCurrency } from "@/src/features/context/CurrencyContext";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

function BrokerProfileContent() {
  const router = useRouter();
  const { profile, isLoading, error, refetch } = useProfile();
  const { summary } = useBrokerWallet();
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();

  const {
    profile: mawsemProfile,
    isLoading: isMawsemLoading,
    error: mawsemError,
  } = useMawsemProfile();
  const { levels: mawsemLevels } = useMawsemLevels();

  const currentMawsemLevel = mawsemLevels.find((l) => l.level === mawsemProfile?.level);
  const mawsemExtraInfo = isMawsemLoading
    ? "Loading your Al Mawsem status…"
    : mawsemError
    ? "Couldn't load Al Mawsem status"
    : !mawsemProfile
    ? "Join Al Mawsem — earn stars when you rent"
    : `${currentMawsemLevel?.name ?? "Member"} · ${mawsemProfile.stars} ★`;

  // Same source the Reviews page itself uses (useReviews) — no separate
  // "broker rating" endpoint exists, so the average is computed here from
  // real reviews written about this account, not a fabricated figure.
  const { reviewsAboutMe, isLoading: isReviewsLoading } = useReviews(profile?.id);
  const averageRating =
    reviewsAboutMe.length > 0
      ? reviewsAboutMe.reduce((sum, r) => sum + r.rating, 0) / reviewsAboutMe.length
      : null;
  const ratingLabel = isReviewsLoading
    ? "…"
    : averageRating !== null
    ? `★ ${averageRating.toFixed(1)}`
    : "No reviews yet";

  const paymentCardItems = [
    {
      Icon: CreditCard,
      label: "Add a payment card",
      description: "For your account",
      actionLabel: "Add",
      onClick: () => router.push("/broker/profile/paymentCard"),
    },
  ];

  const settingsItems = [
    
    {
      Icon: Star,
      label: "My Reviews",
      value: ratingLabel,
      valueClassName: "text-[#C5A572] font-semibold",
      onClick: () => router.push("/broker/profile/reviews"),
    },
    {
      Icon: Landmark,
      label: "Payout Bank · IBAN",
      // No bank/IBAN endpoint exists anywhere in this codebase yet — the
      // payout page itself (src/app/broker/payout/page.tsx) is a local-state
      // form with no fetch, and getLatestWithdrawalRequest() explicitly
      // throws "unavailable until the secure withdrawal flow is enabled."
      // Showing a real value here isn't possible until that backend exists;
      // this is an honest empty state, not a fabricated account number.
      value: "Not added yet",
      valueClassName: "text-[#5E6470] font-medium",
      onClick: () => router.push("/broker/payout"),
    },
    {
      Icon: Bell,
      label: "Notifications",
      onClick: () => router.push("/broker/profile/notification"),
    },
    {
      Icon: Lock,
      label: "Change Password",
      onClick: () => router.push("/broker/profile/ChangePassword"),
    },
    {
      Icon: Globe,
      label: "Language",
      value: "English",
      onClick: () => router.push("/broker/profile/language"),
    },
    {
      Icon: DollarSign,
      label: "Currency",
      value: currency,
      onClick: () => setIsCurrencyModalOpen(true),
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <BrokerSidebar />

      <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader size="lg" />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : !profile ? (
            <ErrorState
              title="No profile data"
              message="We couldn't find any profile information for your account."
              onRetry={refetch}
            />
          ) : (
            <div className="flex flex-col gap-4 max-w-full">
              <BrokerProfileHeaderCard
                name={
                  [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
                  profile.fullLegalName ||
                  profile.email
                }
                avatarUrl={profile.avatarUrl || DEFAULT_AVATAR_URL}
                email={profile.email}
                tierLabel={summary ? `${summary.tier.name} Broker` : "Broker"}
                onEditProfile={() => router.push("/broker/profile/editbio")}
              />

              {summary && <BrokerTierProgressBanner tier={summary.tier} />}

              <MembershipBanner
                tier="Manage Dashboard"
                extraInfo="Tier · Commission · Portfolio"
                icon={LayoutDashboard}
                href="/broker/dashboard"
                showChevron
              />

              <MembershipBanner
                tier="AL MAWSEM Season Pass"
                extraInfo={mawsemExtraInfo}
                icon={Zap}
                bgColor="bg-[#2D2D2D]"
                iconBgColor="bg-[#0D9488]"
                iconColor="text-white"
                href="/broker/mawsem"
                showChevron
              />

              <div className="rounded-2xl border-2 border-dashed border-[#ECC15F80] p-5">
                <ReferralCodeBar codeClassName="text-[#ECC15F]" />
              </div>

              <SettingsListCard
                items={paymentCardItems}
                className="bg-white  "
              />

              <SettingsListCard items={settingsItems} />
            </div>
          )}
        </div>
      </main>

      <CurrencyModal
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        selectedCurrency={currency}
        onApply={(code) => void setCurrency(code)}
      />
    </div>
  );
}

export default function BrokerProfilePage() {
  return (
    <ProfileProvider>
      <BrokerProfileContent />
    </ProfileProvider>
  );
}

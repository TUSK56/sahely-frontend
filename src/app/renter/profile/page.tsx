"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Wallet, Star, CreditCard, Bell, Lock, Globe, DollarSign, LogOut } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import ProfileHeaderCard from "./components/ProfileHeaderCard";
import MembershipBanner from "./components/MembershipBanner";
import AccountVerificationCard from "./components/AccountVerificationCard";
import SettingsListCard from "./components/SettingsListCard";
import CurrencyModal from "./components/Currency";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useMawsemProfile } from "@/src/features/hooks/useMawsemProfile";
import { useCurrency } from "./components/CurrencyContext";
import { useMawsemLevels } from "@/src/features/hooks/useMawsemLevels";
import { logoutUser } from "@/src/lib/api/auth";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

export default function ProfilePage() {
  const router = useRouter();
  const t = useTranslations("Profile");
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
const { currency, setCurrency } = useCurrency();
  const { profile, isLoading, error, refetch } = useProfile();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    profile: mawsemProfile,
    isLoading: isMawsemLoading,
    error: mawsemError,
  } = useMawsemProfile();
  const { levels: mawsemLevels } = useMawsemLevels();

  const currentMawsemLevel = mawsemLevels.find((l) => l.level === mawsemProfile?.level);
  const membershipExtraInfo = isMawsemLoading
    ? t("loadingMawsem")
    : mawsemError
    ? t("mawsemError")
    : !mawsemProfile
    ? t("joinMawsem")
    : `${currentMawsemLevel?.name ?? t("mawsemDefault")} · ${mawsemProfile.stars} ★`;

  const accountItems = [
    {
      Icon: Wallet,
      label: t("wallet"),
      onClick: () => {
        window.location.href = "/renter/wallet";
      },
    },
    {
      Icon: Star,
      label: t("myReviews"),
      onClick: () => {
        window.location.href = "/renter/profile/reviews";
      },
    },
    {
      Icon: CreditCard,
      label: t("paymentMethods"),
      onClick: () => {
        window.location.href = "/renter/profile/paymentMethod";
      },
    },
  ];

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      router.push("/login");
    }
  };

  const preferencesItems = [
    {
      Icon: Bell,
      label: t("notifications"),
      onClick: () => {
        window.location.href = "/renter/profile/notification";
      },
    },
    {
      Icon: Lock,
      label: t("changePassword"),
      onClick: () => {
        window.location.href = "/reset-access";
      },
    },
    {
      Icon: Globe,
      label: t("language"),
      value: t("languageValue"),
      onClick: () => {
        window.location.href = "/renter/profile/language";
      },
    },
    {
      Icon: DollarSign,
      label: t("currency"),
      value: currency,
      onClick: () => setIsCurrencyModalOpen(true),
    },
  ];

  const verificationItems = [
    {
      label: t("kyc"),
      verified: profile?.kycStatus === "APPROVED" || profile?.kycStatus === "VERIFIED",
    },
    { label: t("livenessCheck"), verified: Boolean(profile?.livenessVerified) },
  ];
  const pendingCount = verificationItems.filter((item) => !item.verified).length;

  return (
    <div className="min-h-screen flex bg-[#F4EBE1]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-2 max-w-full w-full mx-auto">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader size="lg" />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : !profile ? (
            <ErrorState
              title={t("noProfileTitle")}
              message={t("noProfileMessage")}
              onRetry={refetch}
            />
          ) : (
            <div className="flex flex-col gap-5">
              <ProfileHeaderCard
                name={
                  [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
                  profile.fullLegalName ||
                  profile.email
                }
                handle={`@${profile.email.split("@")[0]}`}
                email={profile.email}
                phone={profile.phone || t("notProvided")}
                avatarUrl={profile.avatarUrl || DEFAULT_AVATAR_URL}
                aboutYou={profile.aboutYou}
                instagramUrl={profile.instagramUrl}
                tiktokUrl={profile.tiktokUrl}
                facebookUrl={profile.facebookUrl}
                onEditProfile={() => router.push("/renter/profile/editbio")}
              />

              <MembershipBanner tier={t("membershipTier")} extraInfo={membershipExtraInfo} />

              <AccountVerificationCard items={verificationItems} pendingCount={pendingCount} />

              <SettingsListCard items={accountItems} />

              <SettingsListCard title={t("preferences")} items={preferencesItems} />

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-full mx-auto flex items-center justify-center gap-2 border
                border-[#DC2626]/60 text-[#DC2626] font-semibold
                text-sm py-3 rounded-xl hover:bg-[#DC2626]/5
                transition-colors cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm">{isLoggingOut ? t("loggingOut") : t("logout")}</span>
              </button>
            </div>
          )}
        </div>
      </main>

      <CurrencyModal
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        selectedCurrency={currency}
        onApply={(code) => void setCurrency(code as any)}
      />
    </div>
  );
}
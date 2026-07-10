"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

const accountItems = [
  {
    Icon: Wallet,
    label: "Wallet & Credit",
    onClick: () => {
      window.location.href = "/renter/wallet";
    },
  },
  {
    Icon: Star,
    label: "My Reviews",
    onClick: () => {
      window.location.href = "/renter/profile/reviews";
    },
  },
  {
    Icon: CreditCard,
    label: "Payment Methods",
    onClick: () => {
      window.location.href = "/renter/profile/paymentMethod";
    },
  },
];

export default function ProfilePage() {
  const router = useRouter();
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const [currency, setCurrency] = useState("EGP");
  const { profile, isLoading, error, refetch } = useProfile();

  const preferencesItems = [
    { Icon: Bell, label: "Notifications", onClick: () => {
      window.location.href = "/renter/profile/notification";
    }},
    { Icon: Lock, label: "Change Password" , onClick: () => {
      window.location.href = "/renter/profile/ChangePassword";
    }},
    {
      Icon: Globe,
      label: "Language",
      value: "English",
      onClick: () => {
        window.location.href = "/renter/profile/language";
      },
    },
    {
      Icon: DollarSign,
      label: "Currency",
      value: currency,
      onClick: () => setIsCurrencyModalOpen(true),
    },
  ];

  const verificationItems = [
    {
      label: "Identity Verification (KYC)",
      verified: profile?.kycStatus === "APPROVED" || profile?.kycStatus === "VERIFIED",
    },
    { label: "Liveness Check", verified: Boolean(profile?.livenessVerified) },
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
              title="No profile data"
              message="We couldn't find any profile information for your account."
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
                phone={profile.phone || "Not provided"}
                avatarUrl={profile.avatarUrl || DEFAULT_AVATAR_URL}
                aboutYou={profile.aboutYou}
                instagramUrl={profile.instagramUrl}
                tiktokUrl={profile.tiktokUrl}
                facebookUrl={profile.facebookUrl}
                onEditProfile={() => router.push("/renter/profile/editbio")}
              />

              <MembershipBanner tier="AL MAWSEM Season Pass"
               extraInfo="Wave Rider · 47 ★" />

              <AccountVerificationCard items={verificationItems} pendingCount={pendingCount} />

              <SettingsListCard items={accountItems} />

              <SettingsListCard title="Preferences" items={preferencesItems} />

              <button className="w-full mx-auto flex items-center justify-center gap-2 border
                border-[#DC2626]/60 text-[#DC2626] font-semibold
                text-sm py-3 rounded-xl hover:bg-[#DC2626]/5
                transition-colors cursor-pointer">
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </div>
          )}
        </div>
      </main>

      <CurrencyModal                                               
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        selectedCurrency={currency}
        onApply={(code: string) => setCurrency(code)}
      />
    </div>
  );
}
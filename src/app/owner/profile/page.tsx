"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  CreditCard,
  Star,
  Landmark,
  Bell,
  Lock,
  Globe,
  DollarSign,
  LogOut,
  LayoutDashboard,
  Zap,
} from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import MembershipBanner from "@/src/app/renter/profile/components/MembershipBanner";
import SettingsListCard from "@/src/app/renter/profile/components/SettingsListCard";
import OwnerProfileHeaderCard from "./components/OwnerProfileHeaderCard";
import HostBioCard from "./components/HostBioCard";
import CurrencyModal from "./components/Currency";
import { useProfile } from "@/src/features/hooks/useProfile";
import { useOwnerWallet } from "@/src/features/hooks/useOwnerWallet";
import { useCurrency } from "@/src/features/context/CurrencyContext";
import { formatCurrency } from "@/src/lib/utils";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";
const MOCK_PAYMENT_CARD_LABEL = "Visa •••• 8241";
const MOCK_PAYOUT_IBAN_LABEL = "EG•••• 4021";
const MOCK_RATING_LABEL = "★ 4.9";

export default function OwnerProfilePage() {
  const router = useRouter();
  const { profile, isLoading, error, refetch } = useProfile();
  const { summary: walletSummary } = useOwnerWallet();
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();

  const settingsItems = [
    {
      Icon: Wallet,
      label: "Wallet & Credit",
      value: walletSummary
        ? formatCurrency(walletSummary.balance, walletSummary.currency)
        : undefined,
      valueClassName: "text-[#C5A572] font-semibold",
      onClick: () => router.push("/owner/wallet"),
    },
    {
      Icon: CreditCard,
      label: "Payment Card",
      value: MOCK_PAYMENT_CARD_LABEL,
      onClick: () => router.push("/owner/profile/paymentCard"),
    },
    {
      Icon: Star,
      label: "My Reviews",
      value: MOCK_RATING_LABEL,
      valueClassName: "text-[#C5A572] font-semibold",
      onClick: () => router.push("/owner/profile/reviews"),
    },
    {
      Icon: Landmark,
      label: "Payout Bank - IBAN",
      value: MOCK_PAYOUT_IBAN_LABEL,
      valueClassName: "text-[#16A34A] font-semibold",
      onClick: () => router.push("/owner/profile/payoutBank"),
    },
    {
      Icon: Bell,
      label: "Notifications",
      onClick: () => router.push("/owner/profile/notification"),
    },
    {
      Icon: Lock,
      label: "Change Password",
      onClick: () => router.push("/owner/profile/ChangePassword"),
    },
    {
      Icon: Globe,
      label: "Language",
      value: "English",
      onClick: () => router.push("/owner/profile/language"),
    },
    {
      Icon: DollarSign,
      label: "Currency",
      value: currency,
      onClick: () => setIsCurrencyModalOpen(true),
    },
  ];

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
            <div className="flex flex-col gap-3">
              <OwnerProfileHeaderCard
                name={
                  [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
                  profile.fullLegalName ||
                  profile.email
                }
                avatarUrl={profile.avatarUrl || DEFAULT_AVATAR_URL}
                email={profile.email}
                onEditProfile={() => router.push("/owner/profile/editbio")}
              />

              <HostBioCard
                bio={profile.aboutYou || ""}
                instagramUrl={profile.instagramUrl}
                tiktokUrl={profile.tiktokUrl}
                facebookUrl={profile.facebookUrl}
                onAddSocial={() => router.push("/owner/profile/editbio")}
              />

              <MembershipBanner
                tier="Manage Dashboard"
                extraInfo="Properties · Requests · Wallet"
                icon={LayoutDashboard}
                href="/owner/dashboard"
                showChevron
              />

              <MembershipBanner
                tier="AL MAWSEM Season Pass"
                extraInfo="Share Explorer · 33 · Gold status when you complete 2 more stays"
                icon={Zap}
                bgColor="bg-[#2D2D2D] "
                iconBg="rounded-xl"
                iconBgColor="bg-[#0D9488]"
                iconColor="text-white"
                href="/owner/stay/mawsem"
                showChevron
              />

              <SettingsListCard items={settingsItems} />

              <CurrencyModal
                isOpen={isCurrencyModalOpen}
                onClose={() => setIsCurrencyModalOpen(false)}
                selectedCurrency={currency}
                onApply={(code) => void setCurrency(code)}
              />

              <div className="w-full flex justify-center pt-2">
                <button
                  className="w-full max-w-sm inline-flex items-center justify-center gap-2 border border-[#DC2626]/60 text-[#DC2626] font-semibold text-sm px-6 py-2.5 rounded-xl hover:bg-[#DC2626]/5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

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
import { useOwnerProfile } from "@/src/features/hooks/useOwnerProfile";
import { useWallet } from "@/src/features/hooks/useWallet";
import { formatCurrency } from "@/src/lib/utils";
import { ReferralCodeBar } from "@/src/app/broker/portfolio/components/ReferralCodeBar";
import { logoutUser } from "@/src/lib/api/auth";

const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";
const HOST_BIO =
  "Hosting beachfront villas across Marassi & Hacienda Bay. Superhost since 2023 \u{1F3C6}";
const MOCK_PAYMENT_CARD_LABEL = "Visa •••• 8241";
const MOCK_PAYOUT_IBAN_LABEL = "EG•••• 4021";
const MOCK_RATING_LABEL = "★ 4.9";

export default function OwnerProfilePage() {
  const router = useRouter();
  const { profile, isLoading, error, refetch, deleteAccount, isDeletingAccount } = useOwnerProfile();
  const { summary: walletSummary } = useWallet();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } finally {
      router.push("/login");
    }
  };

  const handleDeleteAccountConfirm = async () => {
    setDeleteError(null);
    const success = await deleteAccount();
    if (success) {
      await logoutUser();
      router.push("/login");
    } else {
      setDeleteError("Failed to delete account. Please try again.");
    }
  };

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

              <HostBioCard bio={profile.aboutYou || HOST_BIO} handle={`@${profile.email.split("@")[0]}`} />

              <div className="rounded-2xl border-2 border-dashed border-[#C5A572]/40 p-5 bg-white shadow-sm">
                <ReferralCodeBar codeClassName="text-[#C5A572]" />
              </div>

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
                bgColor="bg-[#2D2D2D]"
                iconBg="rounded-xl"
                iconBgColor="bg-[#0D9488]"
                iconColor="text-white"
                href="/owner/mawsem"
                showChevron
              />

              <SettingsListCard items={settingsItems} />

              <div className="w-full flex flex-col items-center gap-4 pt-2 pb-6">
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 border border-[#DC2626]/60 text-[#DC2626] font-semibold text-sm px-32 py-2.5 rounded-xl hover:bg-[#DC2626]/5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>

                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="text-xs text-red-500 hover:text-red-600 transition-colors font-medium underline cursor-pointer"
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Delete Account Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#EDEBE6]">
            <h3 className="text-lg font-bold text-[#1B2A41] mb-2">Delete Account</h3>
            <p className="text-sm text-[#5E6470] mb-6 leading-relaxed">
              Are you sure you want to delete your account? This action is permanent and will schedule your account for deletion.
              You will lose access to all your properties, bookings, and wallet balance.
            </p>
            {deleteError && (
              <p className="text-xs text-red-500 mb-4">{deleteError}</p>
            )}
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeleteError(null);
                }}
                disabled={isDeletingAccount}
                className="px-4 py-2 text-sm font-semibold text-[#5E6470] hover:bg-gray-50 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccountConfirm}
                disabled={isDeletingAccount}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeletingAccount ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

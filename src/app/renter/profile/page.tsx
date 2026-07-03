"use client";

import { useState } from "react";   
import { useRouter } from "next/navigation";                       
import { Wallet, Star, CreditCard, Bell, Lock, Globe, DollarSign, LogOut } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import ProfileHeaderCard from "./components/ProfileHeaderCard";
import MembershipBanner from "./components/MembershipBanner";
import AccountVerificationCard from "./components/AccountVerificationCard";
import SettingsListCard from "./components/SettingsListCard";
import CurrencyModal from "./components/Currency";        {/* ⬅️ الاسم يفضل CurrencyModal، بس الباث زي ما هو عندك */}

const verificationItems = [
  { label: "Email Confirmed", verified: true },
  { label: "Phone Verified", verified: true },
  { label: "License Verified", verified: false },
  { label: "Payment Card", verified: false },
];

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

  const preferencesItems = [                                          // ⬅️ اتنقل جوه هنا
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

  return (
    <div className="min-h-screen flex bg-[#F4EBE1]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-2 max-w-full w-full mx-auto">
          <div className="flex flex-col gap-5">
            <ProfileHeaderCard
              name="Toka Yaser"
              handle="@tokayasser"
              bio={`Beach lover, coffee addict. Turning the coast into your home when you're here.`}
              phone="+20 100 123 4567"
              avatarUrl="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80"
              onEditProfile={() => router.push("/renter/profile/editbio")} 
            />

            <MembershipBanner tier="AL MAWSEM Season Pass"
             extraInfo="Wave Rider · 47 ★" />

            <AccountVerificationCard items={verificationItems} pendingCount={2} />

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
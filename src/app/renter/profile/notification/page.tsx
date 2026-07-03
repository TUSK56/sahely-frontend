"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import NotificationsHeader from "./components/NotificationsHeader";
import NotificationSection, { NotificationItem } from "./components/NotificationSection";

const INITIAL_SECTIONS: Record<string, NotificationItem[]> = {
  Bookings: [
    {
      id: "booking-updates",
      label: "Booking updates",
      subtitle: "Confirmations, reminders, changes",
      enabled: true,
    },
    {
      id: "checkin-access",
      label: "Check-in & door access",
      subtitle: "Passcode & arrival alerts",
      enabled: true,
    },
    {
      id: "messages-support",
      label: "Messages & support",
      subtitle: "Replies from Sahely & hosts",
      enabled: true,
    },
  ],
  "Al Mawsem & Offers": [
    {
      id: "stars-levelups",
      label: "Stars & level-ups",
      subtitle: "When you earn stars or level up",
      enabled: true,
    },
    {
      id: "promotions",
      label: "Promotions",
      subtitle: "Seasonal deals & discounts",
      enabled: false,
    },
  ],
  Channels: [
    { id: "push", label: "Push notifications", subtitle: "On this device", enabled: true },
    { id: "email", label: "Email", subtitle: "tokayasser345@gmail.com", enabled: true },
    { id: "sms", label: "SMS / WhatsApp", subtitle: "+20 101 ***68", enabled: false },
  ],
};

export default function NotificationsPage() {
  const router = useRouter();
  const [sections, setSections] = useState(INITIAL_SECTIONS);

  const handleToggle = (sectionTitle: string, id: string) => {
    setSections((prev) => ({
      ...prev,
      [sectionTitle]: prev[sectionTitle].map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      ),
    }));
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-2 max-w-full w-full mx-auto">
          <NotificationsHeader onBack={() => router.back()} />

          <div className="max-w-full w-full flex flex-col gap-6 mt-6">
            {Object.entries(sections).map(([title, items]) => (
              <NotificationSection
                key={title}
                title={title}
                items={items}
                onToggle={(id) => handleToggle(title, id)}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

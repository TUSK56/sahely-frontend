"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Settings, Check, Trash2, ShieldAlert } from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import NotificationsHeader from "@/src/app/renter/profile/notification/components/NotificationsHeader";
import NotificationToggle from "@/src/app/renter/profile/notification/components/NotificationToggle";
import { useNotifications } from "@/src/features/hooks/useNotifications";
import { useOpenNotification } from "@/src/features/hooks/useOpenNotification";

export default function OwnerNotificationsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"alerts" | "settings">("alerts");

  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    refetch,
    preferences,
    isPreferencesLoading,
    preferencesError,
    updatePrefs,
    markAsRead,
    deleteNotif,
    fetchPreferences,
  } = useNotifications(false); // disable background poll on this active page

  const handleOpenNotification = useOpenNotification(markAsRead);

  // Fetch preferences once when setting tab is active
  useEffect(() => {
    if (activeTab === "settings" && !preferences) {
      fetchPreferences();
    }
  }, [activeTab, preferences, fetchPreferences]);

  const handleTogglePreference = async (key: string, currentValue: boolean) => {
    await updatePrefs({ [key]: !currentValue });
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .premium-dashboard {
          font-family: 'Outfit', 'Inter', sans-serif;
        }
      `}</style>
      
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-[#F4EBE1]" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-16 pt-2 max-w-full w-full mx-auto">
          <NotificationsHeader onBack={() => router.back()} />

          {/* Navigation Tabs */}
          <div className="flex gap-2 border-b border-gray-200/60 mt-6 mb-8">
            <button
              onClick={() => setActiveTab("alerts")}
              className={`pb-3 text-sm font-semibold tracking-wide border-b-2 px-4 transition-colors cursor-pointer flex items-center gap-2 ${
                activeTab === "alerts"
                  ? "border-[#1B2A41] text-[#1B2A41]"
                  : "border-transparent text-[#9CA3AF] hover:text-[#5E6470]"
              }`}
            >
              <Bell className="w-4 h-4" />
              Alerts
              {unreadCount > 0 && (
                <span className="bg-[#D6392E] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`pb-3 text-sm font-semibold tracking-wide border-b-2 px-4 transition-colors cursor-pointer flex items-center gap-2 ${
                activeTab === "settings"
                  ? "border-[#1B2A41] text-[#1B2A41]"
                  : "border-transparent text-[#9CA3AF] hover:text-[#5E6470]"
              }`}
            >
              <Settings className="w-4 h-4" />
              Preferences
            </button>
          </div>

          {/* Tab Contents */}
          {activeTab === "alerts" ? (
            <div>
              {isLoading ? (
                <div className="flex justify-center py-20">
                  <Loader size="lg" />
                </div>
              ) : error ? (
                <ErrorState message={error} onRetry={refetch} />
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-3xl border border-[#EDEBE6] p-8 shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                    <Bell className="w-8 h-8 text-gray-300" />
                  </div>
                  <h3 className="text-base font-bold text-[#1B2A41] mb-1">No alerts yet</h3>
                  <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
                    We'll let you know when there are updates about your properties or bookings.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => handleOpenNotification(notif)}
                      className={`p-5 rounded-2xl border transition-all shadow-sm flex items-start justify-between gap-4 hover:border-gray-200/80 cursor-pointer ${
                        notif.isRead
                          ? "border-[#EDEBE6] bg-white"
                          : "border-[#C5A572]/40 bg-[#C5A572]/5"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-sm font-bold text-[#1B2A41]">{notif.title}</h3>
                          {!notif.isRead && (
                            <span className="w-2 h-2 rounded-full bg-[#C5A572]" />
                          )}
                          <span className="text-[11px] text-[#9CA3AF] font-medium">
                            {formatTimeAgo(notif.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-[#5E6470] mt-2 leading-relaxed">
                          {notif.body}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!notif.isRead && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(notif.id);
                            }}
                            className="p-2 text-gray-400 hover:text-[#C5A572] hover:bg-[#C5A572]/10 rounded-xl transition-all cursor-pointer"
                            title="Mark as read"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotif(notif.id);
                          }}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              {isPreferencesLoading ? (
                <div className="flex justify-center py-20">
                  <Loader size="lg" />
                </div>
              ) : preferencesError ? (
                <ErrorState message={preferencesError} onRetry={fetchPreferences} />
              ) : !preferences ? (
                <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-3xl border border-[#EDEBE6] p-8 shadow-sm">
                  <ShieldAlert className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">Could not retrieve your notification settings.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* Alert Types Section */}
                  <div>
                    <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-3">
                      Alert Types
                    </h2>
                    <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5 py-2 shadow-sm">
                      <div className="flex items-center justify-between py-4 border-b border-gray-100/50 last:border-0">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1A1A1A]">Booking updates</p>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">Confirmations, check-in details, reminders, and passcode alerts</p>
                        </div>
                        <NotificationToggle
                          checked={preferences.bookingReminders}
                          onChange={() => handleTogglePreference("bookingReminders", preferences.bookingReminders)}
                          label="Booking updates"
                        />
                      </div>
                      <div className="flex items-center justify-between py-4 border-b border-gray-100/50 last:border-0">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1A1A1A]">Promotions & offers</p>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">Seasonal updates, deals, discounts, and level-up rewards</p>
                        </div>
                        <NotificationToggle
                          checked={preferences.promotional}
                          onChange={() => handleTogglePreference("promotional", preferences.promotional)}
                          label="Promotions & offers"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Notification Channels Section */}
                  <div>
                    <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-3">
                      Notification Channels
                    </h2>
                    <div className="bg-white rounded-2xl border border-[#EDEBE6] px-5 py-2 shadow-sm">
                      <div className="flex items-center justify-between py-4 border-b border-gray-100/50 last:border-0">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1A1A1A]">Push notifications</p>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">Alerts directly on your logged-in devices</p>
                        </div>
                        <NotificationToggle
                          checked={preferences.pushEnabled}
                          onChange={() => handleTogglePreference("pushEnabled", preferences.pushEnabled)}
                          label="Push notifications"
                        />
                      </div>
                      <div className="flex items-center justify-between py-4 border-b border-gray-100/50 last:border-0">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1A1A1A]">Email</p>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">Alerts sent to your registered email address</p>
                        </div>
                        <NotificationToggle
                          checked={preferences.emailEnabled}
                          onChange={() => handleTogglePreference("emailEnabled", preferences.emailEnabled)}
                          label="Email"
                        />
                      </div>
                      <div className="flex items-center justify-between py-4 border-b border-gray-100/50 last:border-0">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1A1A1A]">SMS / WhatsApp</p>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">Direct text alerts to your mobile phone</p>
                        </div>
                        <NotificationToggle
                          checked={preferences.smsEnabled}
                          onChange={() => handleTogglePreference("smsEnabled", preferences.smsEnabled)}
                          label="SMS"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

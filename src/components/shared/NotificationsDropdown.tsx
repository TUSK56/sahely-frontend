"use client";

import Link from "next/link";
import { Bell, Loader2 } from "lucide-react";
import type { Notification } from "@/src/types/notifications";

interface NotificationsDropdownProps {
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;
  onOpenNotification: (notif: Notification) => void;
  viewAllHref: string;
  onClose: () => void;
}

function formatTimeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const diff = Date.now() - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "Just now";
  if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}
// The latest few notifications, shown right under the bell — the full
// history/preferences page is still reachable via "View all" below, unchanged.
const PREVIEW_COUNT = 6;

export function NotificationsDropdown({
  notifications,
  isLoading,
  error,
  onOpenNotification,
  viewAllHref,
  onClose,
}: NotificationsDropdownProps) {
  const preview = notifications.slice(0, PREVIEW_COUNT);

  return (
    <div className="fixed left-4 right-4 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden z-50">
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-sm font-bold text-[#1B2A41]">Notifications</p>
      </div>

      <div className="max-h-[60vh] sm:max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-[#C5A572]" />
          </div>
        ) : error ? (
          <p className="px-4 py-6 text-xs text-red-500 text-center">{error}</p>
        ) : preview.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-8 px-4">
            <Bell className="w-6 h-6 text-gray-300 mb-2" />
            <p className="text-xs text-gray-400">No notifications yet.</p>
          </div>
        ) : (
          <ul>
            {preview.map((notif) => (
              <li key={notif.id}>
                <button
                  type="button"
                  onClick={() => {
                    onOpenNotification(notif);
                    onClose();
                  }}
                  className={`w-full text-left px-4 py-3 border-b border-gray-50 last:border-0 transition-colors hover:bg-gray-50 cursor-pointer ${
                    notif.isRead ? "" : "bg-[#C5A572]/5"
                  }`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-bold text-[#1B2A41] truncate">{notif.title}</p>
                    {!notif.isRead && <span className="w-1.5 h-1.5 rounded-full bg-[#C5A572] shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[#5E6470] mt-1 line-clamp-2">{notif.body}</p>
<p
  className="text-[10px] text-[#9CA3AF] mt-1"
  title={new Date(notif.createdAt).toLocaleString()}
>
  {formatTimeAgo(notif.createdAt)}
</p>                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Link
        href={viewAllHref}
        onClick={onClose}
        className="block text-center px-4 py-3 text-xs font-semibold text-[#C5A572] hover:bg-gray-50 border-t border-gray-100 transition-colors"
      >
        View all
      </Link>
    </div>
  );
}

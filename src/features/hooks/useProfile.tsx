"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getMyProfile, updateMyProfile, uploadMyAvatar } from "@/src/lib/api/profile";
import type { UpdateProfileApiPayload } from "@/src/lib/api/profile";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { UpdateProfilePayload, UserProfile } from "@/src/types/profile";

/**
 * Routes that should never trigger a profile fetch or a 401→/login redirect.
 * These are all pre-auth (registration/login funnel) or public pages where the
 * user is not expected to have a session token — e.g. the mobile browser
 * scanning the identity-verification QR code.
 *
 * Verified against the actual folder names in src/app/(auth)/ and src/app/.
 */
const PUBLIC_ROUTES = [
  "/identity-verification",
  "/login",
  "/signup",
  "/ChooseRolePage",
  "/email-verification",
  "/verification",
  "/verify-code",
  "/reset-access",
  "/set-new-password",
  "/access-restored",
  "/welcome",
  "/terms",
  "/privacy",
  "/join",
  "/wishlists/join",
];

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + "/"));
}

interface UseProfileReturn {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  isUpdating: boolean;
  updateError: string | null;
  updateProfile: (payload: UpdateProfilePayload) => Promise<boolean>;
  isUploadingAvatar: boolean;
  avatarUploadError: string | null;
  uploadAvatar: (file: File) => Promise<boolean>;
}

function useProfileState(): UseProfileReturn {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(null);

  useEffect(() => {
    // On public/unauthenticated routes, skip the profile fetch entirely so
    // an expected 401 doesn't redirect the user to /login (this was breaking
    // the mobile identity-verification flow where the phone has no session).
    if (isPublicRoute(pathname)) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    getMyProfile()
      .then((response) => {
        if (cancelled) return;
        const data = response.data;
        // Normalize snake_case avatar_url from API to camelCase avatarUrl
        if (!data.avatarUrl && (data as Record<string, unknown>).avatar_url) {
          data.avatarUrl = (data as Record<string, unknown>).avatar_url as string;
        }
        setProfile(data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load profile.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken, router, pathname]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((t) => t + 1);
  }, []);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      setIsUpdating(true);
      setUpdateError(null);
      try {
        // Map camelCase (from UI) -> snake_case (backend DTO).
        const mappedPayload: UpdateProfileApiPayload = {};

        if (payload.firstName !== undefined) mappedPayload.first_name = payload.firstName;
        if (payload.lastName !== undefined) mappedPayload.last_name = payload.lastName;
        // Confirmed live: the backend DTO also accepts `phone_otp_code` alongside
        // `phone`, implying a real phone change needs an OTP-verification step
        // that doesn't exist in this app yet — sent here regardless, since the
        // field itself is real, but a backend rejection here is expected until
        // that OTP flow is built, not a bug in this mapping.
        if (payload.phone !== undefined) mappedPayload.phone = payload.phone;
        if (payload.aboutYou !== undefined) mappedPayload.about_you = payload.aboutYou;

        if (payload.instagramUrl !== undefined) {
          mappedPayload.instagram_url = payload.instagramUrl.trim();
        }
        if (payload.tiktokUrl !== undefined) {
          mappedPayload.tiktok_url = payload.tiktokUrl.trim();
        }
        if (payload.facebookUrl !== undefined) {
          mappedPayload.facebook_url = payload.facebookUrl.trim();
        }

        const response = await updateMyProfile(mappedPayload);
        // Merge rather than replace: guards against a backend response that omits
        // fields not covered by this update (matches the uploadAvatar pattern below).
        setProfile((prev) => (prev ? { ...prev, ...response.data } : response.data));
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return false;
        }
        if (err instanceof ApiError) {
          const responseBody = err.data as { data?: { details?: string[] } };
          const details = responseBody?.data?.details;
          setUpdateError(
            details && details.length > 0
              ? `${err.message}: ${details.join(" ")}`
              : err.message
          );
        } else {
          setUpdateError("Failed to update profile.");
        }
        return false;
      } finally {
        setIsUpdating(false);
      }
    },
    [router]
  );

  const uploadAvatar = useCallback(
    async (file: File) => {
      setIsUploadingAvatar(true);
      setAvatarUploadError(null);
      try {
        const response = await uploadMyAvatar(file);
        // The backend may return avatar_url (snake_case) or avatarUrl (camelCase)
        // depending on the serializer. Handle both to be safe.
        const rawData = response.data as Record<string, unknown>;
        const newAvatarUrl = (rawData.avatarUrl ?? rawData.avatar_url) as string | undefined;
        if (newAvatarUrl) {
          // Append a cache-busting query param so the browser doesn't serve
          // the stale cached image when the URL path hasn't changed.
          const freshUrl = `${newAvatarUrl}?t=${Date.now()}`;
          setProfile((prev) => (prev ? { ...prev, avatarUrl: freshUrl } : prev));
        } else {
          // Fallback: refetch the full profile to pick up the new avatar
          setReloadToken((t) => t + 1);
        }
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.push("/login");
          return false;
        }
        if (err instanceof ApiError) {
          const responseBody = err.data as { data?: { details?: string[] } };
          const details = responseBody?.data?.details;
          setAvatarUploadError(
            details && details.length > 0
              ? `${err.message}: ${details.join(" ")}`
              : err.message
          );
        } else {
          setAvatarUploadError("Failed to upload avatar.");
        }
        return false;
      } finally {
        setIsUploadingAvatar(false);
      }
    },
    [router]
  );

  return {
    profile,
    isLoading,
    error,
    refetch,
    isUpdating,
    updateError,
    updateProfile,
    isUploadingAvatar,
    avatarUploadError,
    uploadAvatar,
  };
}

const ProfileContext = createContext<UseProfileReturn | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const value = useProfileState();
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): UseProfileReturn {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return ctx;
}
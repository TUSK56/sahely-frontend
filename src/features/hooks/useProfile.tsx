"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMyProfile, updateMyProfile, uploadMyAvatar } from "@/src/lib/api/profile";
import type { UpdateProfileApiPayload } from "@/src/lib/api/profile";
import { ApiError, clearAuthToken } from "@/src/lib/api/client";
import type { UpdateProfilePayload, UserProfile } from "@/src/types/profile";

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

/**
 * Builds a full social media URL from either a bare username or an already-complete URL.
 * Returns undefined if the input is empty, so callers can skip sending the field.
 */
function buildSocialUrl(
  platform: "instagram" | "tiktok" | "facebook",
  value: string
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed; // already a full URL

  const username = trimmed.replace(/^@/, "");
  switch (platform) {
    case "instagram":
      return `https://instagram.com/${username}`;
    case "tiktok":
      return `https://tiktok.com/@${username}`;
    case "facebook":
      return `https://facebook.com/${username}`;
  }
}

function useProfileState(): UseProfileReturn {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(null);

  useEffect(() => {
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
  }, [reloadToken, router]);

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
        // Map camelCase (from UI) -> snake_case (backend DTO), building full
        // social URLs from bare usernames where needed.
        const mappedPayload: UpdateProfileApiPayload = {};

        if (payload.firstName !== undefined) mappedPayload.first_name = payload.firstName;
        if (payload.lastName !== undefined) mappedPayload.last_name = payload.lastName;
        if (payload.aboutYou !== undefined) mappedPayload.about_you = payload.aboutYou;

        if (payload.instagramUrl !== undefined) {
          const url = buildSocialUrl("instagram", payload.instagramUrl);
          if (url) mappedPayload.instagram_url = url;
        }
        if (payload.tiktokUrl !== undefined) {
          const url = buildSocialUrl("tiktok", payload.tiktokUrl);
          if (url) mappedPayload.tiktok_url = url;
        }
        if (payload.facebookUrl !== undefined) {
          const url = buildSocialUrl("facebook", payload.facebookUrl);
          if (url) mappedPayload.facebook_url = url;
        }

        const response = await updateMyProfile(mappedPayload);
        setProfile(response.data);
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
        setProfile((prev) => (prev ? { ...prev, avatarUrl: response.data.avatarUrl } : prev));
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
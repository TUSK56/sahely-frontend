"use client";

import { useCallback, useState } from "react";
import { useProfile } from "./useProfile";
import { useReferral } from "./useReferral";
import { deleteMyAvatar, deleteMyAccount, updateFcmToken } from "@/src/lib/api/profile";
import { ApiError } from "@/src/lib/api/client";

export function useOwnerProfile() {
  const {
    profile,
    isLoading: isProfileLoading,
    error: profileError,
    refetch: refetchProfile,
    isUpdating,
    updateError,
    updateProfile,
    isUploadingAvatar,
    avatarUploadError,
    uploadAvatar,
  } = useProfile();

  const {
    referral,
    isLoading: isReferralLoading,
    error: referralError,
    refetch: refetchReferral,
  } = useReferral();

  const [isDeletingAvatar, setIsDeletingAvatar] = useState(false);
  const [avatarDeleteError, setAvatarDeleteError] = useState<string | null>(null);

  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [accountDeleteError, setAccountDeleteError] = useState<string | null>(null);

  const [isUpdatingFcmToken, setIsUpdatingFcmToken] = useState(false);
  const [fcmTokenError, setFcmTokenError] = useState<string | null>(null);

  const deleteAvatar = useCallback(async (): Promise<boolean> => {
    setIsDeletingAvatar(true);
    setAvatarDeleteError(null);
    try {
      await deleteMyAvatar();
      // Refetch the profile to sync changes
      refetchProfile();
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setAvatarDeleteError(err.message);
      } else {
        setAvatarDeleteError("Failed to delete avatar.");
      }
      return false;
    } finally {
      setIsDeletingAvatar(false);
    }
  }, [refetchProfile]);

  const deleteAccount = useCallback(async (): Promise<boolean> => {
    setIsDeletingAccount(true);
    setAccountDeleteError(null);
    try {
      await deleteMyAccount();
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setAccountDeleteError(err.message);
      } else {
        setAccountDeleteError("Failed to schedule account deletion.");
      }
      return false;
    } finally {
      setIsDeletingAccount(false);
    }
  }, []);

  const updateFcm = useCallback(async (token: string): Promise<boolean> => {
    setIsUpdatingFcmToken(true);
    setFcmTokenError(null);
    try {
      await updateFcmToken(token);
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setFcmTokenError(err.message);
      } else {
        setFcmTokenError("Failed to update FCM token.");
      }
      return false;
    } finally {
      setIsUpdatingFcmToken(false);
    }
  }, []);

  const refetchAll = useCallback(() => {
    refetchProfile();
    refetchReferral();
  }, [refetchProfile, refetchReferral]);

  return {
    profile,
    referral,
    isLoading: isProfileLoading || isReferralLoading,
    isProfileLoading,
    isReferralLoading,
    error: profileError || referralError,
    profileError,
    referralError,
    refetch: refetchAll,

    // Profile updates
    isUpdating,
    updateError,
    updateProfile,

    // Avatar upload
    isUploadingAvatar,
    avatarUploadError,
    uploadAvatar,

    // Avatar delete
    isDeletingAvatar,
    avatarDeleteError,
    deleteAvatar,

    // Account delete
    isDeletingAccount,
    accountDeleteError,
    deleteAccount,

    // FCM Token
    isUpdatingFcmToken,
    fcmTokenError,
    updateFcm,
  };
}

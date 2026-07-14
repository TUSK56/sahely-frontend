"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import Loader from "@/src/components/ui/loader";
import ErrorState from "@/src/components/shared/ErrorState/ErrorState";
import { ChevronLeft, Camera, Trash2 } from "lucide-react";
import { FaInstagram, FaTiktok, FaFacebook } from "react-icons/fa";
import { useOwnerProfile } from "@/src/features/hooks/useOwnerProfile";

const MAX_BIO_LENGTH = 150;
const DEFAULT_AVATAR_URL = "/images/profileInfo.jpg";

export default function EditBioPage() {
  const router = useRouter();
  const {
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
    isDeletingAvatar,
    avatarDeleteError,
    deleteAvatar,
  } = useOwnerProfile();

  const [bio, setBio] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [facebook, setFacebook] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form fields from profile data once loaded
  useEffect(() => {
    if (profile && !initialized) {
      setBio(profile.aboutYou || "");
      setInstagram(profile.instagramUrl || "");
      setTiktok(profile.tiktokUrl || "");
      setFacebook(profile.facebookUrl || "");
      setInitialized(true);
    }
  }, [profile, initialized]);

  // Clean up object URL on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const avatar = localPreviewUrl || profile?.avatarUrl || DEFAULT_AVATAR_URL;
  const hasCustomAvatar = Boolean(profile?.avatarUrl);

  const handleAvatarButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    // Show the selected image instantly while upload is in progress
    const previewUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(previewUrl);
    const success = await uploadAvatar(file);
    if (success) {
      // Server state is now updated; clear the local preview so the
      // cache-busted server URL (from the hook) takes over.
      setLocalPreviewUrl(null);
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleDeleteAvatar = async () => {
    if (confirm("Are you sure you want to remove your profile photo?")) {
      await deleteAvatar();
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    const saved = await updateProfile({
      aboutYou: bio,
      instagramUrl: instagram,
      facebookUrl: facebook,
      tiktokUrl: tiktok,
    });
    if (saved) {
      router.push("/owner/profile");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4EBE1] flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[#F4EBE1] flex items-center justify-center px-4">
        <ErrorState
          message={error || "We couldn't find any profile information for your account."}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');

        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .serif-title {
          font-family: 'Playfair Display', 'Georgia', serif;
        }
      `}</style>
      <Navbar bgColor="bg-[#F4EBE1]" />
      <div className="w-full px-8 pt-8 pb-16">
        {/* Back Button & Page Title */}
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={() => router.push("/owner/profile")}
            className="w-8.5 h-8.5 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
          </button>
          <h1 className="serif-title text-[28px] font-semibold text-[#1B2A41] leading-tight">Edit Bio</h1>
        </div>
        <p className="text-[13px] text-[#5E6470] ml-[42px] mb-10">
          Update your photo and how others see you
        </p>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative shrink-0">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border border-white shadow-sm">
              <img
                src={avatar}
                alt="Profile"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_AVATAR_URL;
                }}
              />
              {(isUploadingAvatar || isDeletingAvatar) && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Loader size="sm" variant="white" />
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarFileChange}
            />
            <button
              type="button"
              onClick={handleAvatarButtonClick}
              disabled={isUploadingAvatar || isDeletingAvatar}
              className="absolute bottom-0 right-0 w-8.5 h-8.5 bg-[#C5A572] rounded-full flex items-center justify-center shadow-md border-2 border-white hover:bg-[#b59562] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Camera className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
          <div className="flex items-center gap-4 mt-3">
            <p
              onClick={handleAvatarButtonClick}
              className="text-[12.5px] font-semibold text-[#C5A572] cursor-pointer hover:text-[#b59562] transition-colors"
            >
              {isUploadingAvatar ? "Uploading…" : "Change photo"}
            </p>
            {hasCustomAvatar && (
              <button
                type="button"
                onClick={handleDeleteAvatar}
                disabled={isUploadingAvatar || isDeletingAvatar}
                className="text-[12.5px] font-semibold text-red-500 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
          {(avatarUploadError || avatarDeleteError) && (
            <p className="text-xs text-red-500 mt-2 text-center max-w-xs">
              {avatarUploadError || avatarDeleteError}
            </p>
          )}
        </div>

        {/* About You */}
        <div className="mb-8">
          <p className="text-[13px] font-bold text-[#1B2A41] mb-2.5">About you</p>
          <div className="bg-white rounded-[20px] border border-[#C5A572]/40 transition-colors shadow-sm">
            <textarea
              value={bio}
              onChange={(e) => {
                if (e.target.value.length <= MAX_BIO_LENGTH) setBio(e.target.value);
              }}
              rows={3}
              className="w-full px-5 py-4 bg-transparent outline-none resize-none text-[13.5px] text-[#1B2A41] placeholder-gray-400 leading-relaxed"
              placeholder="Tell us a bit about yourself..."
            />
            <div className="flex justify-end px-5 pb-3">
              <span className="text-[11px] text-[#5E6470] font-medium">
                {bio.length} / {MAX_BIO_LENGTH}
              </span>
            </div>
          </div>
        </div>

        {/* Social Link Sections */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <p className="text-[15px] font-bold text-[#1B2A41]">Link social accounts</p>
            <span className="text-[11px] text-[#C5A572] font-medium">· optional</span>
          </div>
          <div className="space-y-4">
            {/* Instagram */}
            <div className="bg-white border border-[#1B2A41]/10 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FaInstagram className="w-4 h-4 text-[#D5BE92]" />
                  <span className="text-[13px] font-bold text-[#1B2A41]">Instagram</span>
                </div>
                {instagram.trim() ? (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#E3F3E6] text-[#2F8B4A]">
                    Linked
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#F4EBE1] text-[#C5A572]">
                    Optional
                  </span>
                )}
              </div>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="Add your Instagram URL"
                className={`w-full border rounded-xl px-4 py-3 text-[13px] text-[#1B2A41] outline-none transition-colors ${instagram.trim() ? 'bg-white border-[#C5A572]/40 focus:border-[#C5A572]' : 'bg-gray-50 border-[#1B2A41]/5 placeholder-gray-400 focus:border-[#C5A572] focus:bg-white'}`}
              />
            </div>
            {/* TikTok */}
            <div className="bg-white border border-[#1B2A41]/10 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FaTiktok className="w-4 h-4 text-[#D5BE92]" />
                  <span className="text-[13px] font-bold text-[#1B2A41]">TikTok</span>
                </div>
                {tiktok.trim() ? (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#E3F3E6] text-[#2F8B4A]">
                    Linked
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#F4EBE1] text-[#C5A572]">
                    Optional
                  </span>
                )}
              </div>
              <input
                type="text"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="Add your TikTok URL"
                className={`w-full border rounded-xl px-4 py-3 text-[13px] text-[#1B2A41] outline-none transition-colors ${tiktok.trim() ? 'bg-white border-[#C5A572]/40 focus:border-[#C5A572]' : 'bg-gray-50 border-[#1B2A41]/5 placeholder-gray-400 focus:border-[#C5A572] focus:bg-white'}`}
              />
            </div>
            {/* Facebook */}
            <div className="bg-white border border-[#1B2A41]/10 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FaFacebook className="w-4 h-4 text-[#D5BE92]" />
                  <span className="text-[13px] font-bold text-[#1B2A41]">Facebook</span>
                </div>
                {facebook.trim() ? (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#E3F3E6] text-[#2F8B4A]">
                    Linked
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#F4EBE1] text-[#C5A572]">
                    Optional
                  </span>
                )}
              </div>
              <input
                type="text"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="Add your Facebook URL"
                className={`w-full border rounded-xl px-4 py-3 text-[13px] text-[#1B2A41] outline-none transition-colors ${facebook.trim() ? 'bg-white border-[#C5A572]/40 focus:border-[#C5A572]' : 'bg-gray-50 border-[#1B2A41]/5 placeholder-gray-400 focus:border-[#C5A572] focus:bg-white'}`}
              />
            </div>
          </div>
        </div>

        {updateError && (
          <p className="text-center text-sm text-red-500 mb-4">{updateError}</p>
        )}
        <div className="w-full flex justify-center">
          <button
            onClick={handleSave}
            disabled={isUpdating}
            className="w-full max-w-[240px] bg-[#1B2A41] hover:bg-[#243652] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-lg text-[12px] transition-colors cursor-pointer shadow-sm"
          >
            {isUpdating ? "Saving…" : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}

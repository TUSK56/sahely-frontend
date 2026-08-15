"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import Navbar from "@/src/components/shared/Navbar";
import {
  Heart,
  Star,
  MapPin,
  Bed,
  Bath,
  Share2,
  MessageSquare,
  Send,
  Sparkles,
  ChevronLeft,
  X,
  Link2,
  Check,
  Upload,
  MoreHorizontal,
} from "lucide-react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import type { WishlistItem } from "@/src/lib/wishlistStore";
import { mapWishlistDetailPropertyToItem } from "@/src/lib/mapApiPropertyToWishlistItem";
import { getPropertyById } from "@/src/app/renter/propertyService";
import CompareCollection from "./CompareCollection";
import { useRoleBasePath } from "@/src/features/context/RoleBasePathContext";
import {
  getMyWishlists,
  createWishlist,
  getWishlistById,
  removePropertyFromWishlist,
  deleteWishlist,
  compareWishlistProperties,
  WishlistSummary,
  WishlistDetail,
  getWishlistMessages,
  sendWishlistMessage,
  deleteWishlistMessage,
  getWishlistMembers,
  removeWishlistMember,
  getWishlistShareLink,
  WishlistMember,
  WishlistMessage,
} from "@/src/lib/api/wishlists";
import { setPropertyMembership } from "@/src/lib/api/wishlistMembership";
import { Loader2, Plus, AlertCircle, RefreshCw, Trash2, Users, UserMinus } from "lucide-react";

const SahelyLogo = ({ className = "", color = "#FFFFFF", accentColor = "#C5A572" }: { className?: string; color?: string; accentColor?: string }) => (
  <svg
    viewBox="0 0 48 40"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="38" cy="6" r="4" fill={accentColor} />
    <path
      d="M2 20 L16 4 L30 20"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M2 30 C7 26, 12 34, 17 30 C22 26, 27 34, 32 30 C37 26, 42 34, 46 30"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);



const ImagePlaceholder = () => (
  <div className="w-full h-full flex items-center justify-center bg-[#EAEAEA] text-[#B8BCC4]">
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  </div>
);

function getShortLabel(title?: string): string {
  if (!title) return "";
  return title.split(" ")[0];
}

// Turns a wishlist name into a URL-friendly slug.
function slugify(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function fillMissingWishlistImages(items: WishlistItem[]): Promise<WishlistItem[]> {
  return Promise.all(
    items.map(async (item) => {
      if (item.image) return item;
      try {
        const res = await getPropertyById(String(item.id));
        const image = res.data?.images?.[0];
        return image ? { ...item, image } : item;
      } catch {
        return item;
      }
    })
  );
}

export default function WishlistPage() {
  const router = useRouter();
  const { basePath } = useRoleBasePath();
  const [removingId, setRemovingId] = useState<string | number | null>(null);

  const [wishlists, setWishlists] = useState<WishlistSummary[]>([]);
  const [loadingWishlists, setLoadingWishlists] = useState(true);
  const [wishlistsError, setWishlistsError] = useState<string | null>(null);

  const [activeWishlistId, setActiveWishlistId] = useState<string | null>(null);
  const [activeWishlistName, setActiveWishlistName] = useState<string>("");
  const [wishlistProperties, setWishlistProperties] = useState<WishlistItem[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [propertiesError, setPropertiesError] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<WishlistMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);

  const [members, setMembers] = useState<WishlistMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);

  const [compareOpen, setCompareOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [liveShareUrl, setLiveShareUrl] = useState<string>("");
  const [loadingShareUrl, setLoadingShareUrl] = useState(false);

  const [comparedProperties, setComparedProperties] = useState<WishlistItem[]>([]);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newWishlistName, setNewWishlistName] = useState("");
  const [isCreatingWishlist, setIsCreatingWishlist] = useState(false);
  const [createWishlistError, setCreateWishlistError] = useState<string | null>(null);

  const [deletingWishlist, setDeletingWishlist] = useState<WishlistSummary | null>(null);
  const [isDeletingWishlist, setIsDeletingWishlist] = useState(false);
  const [deleteWishlistError, setDeleteWishlistError] = useState<string | null>(null);

  // Active collection object to check collection-level ownership
  const activeWishlist = wishlists.find((w) => w.id === activeWishlistId);
  const isOwner = activeWishlist?.is_owner === true || activeWishlist?.role === "owner" || activeWishlist?.name === "Saved";

  const chatPropA = wishlistProperties[0];
  const chatPropB = wishlistProperties[1];
  const hasChatPair = Boolean(chatPropA && chatPropB);

  // Real collection link — fallback or live share url
  const origin = typeof window !== "undefined" ? window.location.origin : "https://sahely.app";
  const shareUrl = liveShareUrl || (activeWishlistId
    ? `${origin}${basePath}/wishlist/${activeWishlistId}`
    : `${origin}${basePath}/wishlist`);

  // Invite link — directs friends to sign up and view this wishlist
  const inviteUrl = liveShareUrl || (activeWishlistId
    ? `${origin}/signup?invite=wishlist&ref=${activeWishlistId}`
    : `${origin}/signup`);

  const handleToggleSelect = (id: string | number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCompareClick = async () => {
    if (selectedIds.size < 2) {
      setToastMessage("Please select at least 2 properties to compare.");
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    if (!activeWishlistId) return;

    setLoadingCompare(true);
    setCompareError(null);
    setCompareOpen(true);
    try {
      const response = await compareWishlistProperties(
        activeWishlistId,
        Array.from(selectedIds) as string[]
      );
      if (response.success && response.data?.properties) {
        const mapped = response.data.properties.map((p: any) =>
          mapWishlistDetailPropertyToItem(p, activeWishlistName)
        );
        setComparedProperties(await fillMissingWishlistImages(mapped));
      } else {
        throw new Error("Failed to fetch comparison data.");
      }
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : "Failed to compare properties.");
    } finally {
      setLoadingCompare(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard failed silently
    }
  };

  // Opens the OS-level share sheet (works on mobile browsers and some
  // desktop browsers). Falls back to copying the link if unsupported.
  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: activeWishlistName,
          text: `Check out my "${activeWishlistName}" collection on Sahely`,
          url: shareUrl,
        });
      } catch {
        // user cancelled the share sheet or it failed - ignore silently
      }
    } else {
      handleCopyLink();
    }
  };

  // Copy the invite link to clipboard
  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // clipboard failed silently
    }
  };

  // Share invite link via native share or copy
  const handleInvite = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Join me on Sahely!",
          text: `I'm planning a trip on Sahely — join my "${activeWishlistName}" wishlist and help pick the best spots!`,
          url: inviteUrl,
        });
      } catch {
        handleCopyInvite();
      }
    } else {
      handleCopyInvite();
    }
  };

  const fetchWishlists = async (selectFirst = true) => {
    setLoadingWishlists(true);
    setWishlistsError(null);
    try {
      const list = await getMyWishlists();
      setWishlists(list);
      if (list.length > 0) {
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          const activeParam = urlParams.get("active");
          const targetWl = activeParam ? list.find((w) => w.id === activeParam) : null;

          if (targetWl) {
            setActiveWishlistId(targetWl.id);
            setActiveWishlistName(targetWl.name);
            return;
          }
        }

        if (selectFirst) {
          setActiveWishlistId(list[0].id);
          setActiveWishlistName(list[0].name);
        }
      } else {
        setActiveWishlistId(null);
        setActiveWishlistName("");
        setWishlistProperties([]);
      }
    } catch (err) {
      setWishlistsError(err instanceof Error ? err.message : "Failed to load wishlists.");
    } finally {
      setLoadingWishlists(false);
    }
  };

  const fetchActiveWishlistProperties = async () => {
    if (!activeWishlistId) return;
    setLoadingProperties(true);
    setPropertiesError(null);
    try {
      const detail = await getWishlistById(activeWishlistId);
      const mapped = (detail.properties || []).map((p: any) =>
        mapWishlistDetailPropertyToItem(p, detail.name)
      );
      setWishlistProperties(await fillMissingWishlistImages(mapped));
    } catch (err) {
      setPropertiesError(err instanceof Error ? err.message : "Failed to load properties.");
    } finally {
      setLoadingProperties(false);
    }
  };

  const fetchMessages = async () => {
    if (!activeWishlistId) return;
    setLoadingMessages(true);
    setMessagesError(null);
    try {
      const msgs = await getWishlistMessages(activeWishlistId);
      console.log("[fetchMessages] response:", JSON.stringify(msgs).slice(0, 500));
      setMessages(msgs);
    } catch (err) {
      console.error("[fetchMessages] error:", err);
      setMessagesError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setLoadingMessages(false);
    }
  };

  const fetchMembers = async () => {
    if (!activeWishlistId) return;
    setLoadingMembers(true);
    try {
      const data = await getWishlistMembers(activeWishlistId);
      console.log("[fetchMembers] response:", JSON.stringify(data).slice(0, 500));
      setMembers(data?.members || []);
    } catch (err) {
      console.error("[fetchMembers] error:", err);
      // leave members empty on error
    } finally {
      setLoadingMembers(false);
    }
  };

  const fetchShareLink = async () => {
    if (!activeWishlistId) return;
    setLoadingShareUrl(true);
    try {
      const data = await getWishlistShareLink(activeWishlistId);
      if (data?.share_url) {
        setLiveShareUrl(data.share_url);
      }
    } catch {
      // fallback to computed url
    } finally {
      setLoadingShareUrl(false);
    }
  };

  useEffect(() => {
    fetchWishlists();
  }, []);

  useEffect(() => {
    if (activeWishlistId) {
      fetchActiveWishlistProperties();
      setSelectedIds(new Set());
      if (chatOpen) {
        fetchMessages();
      }
      fetchMembers();
    }
  }, [activeWishlistId]);

  useEffect(() => {
    if (chatOpen && activeWishlistId) {
      fetchMessages();
    }
  }, [chatOpen]);

  useEffect(() => {
    if (shareOpen && activeWishlistId) {
      fetchShareLink();
    }
  }, [shareOpen, activeWishlistId]);

  useEffect(() => {
    const handleMembershipChanged = () => {
      fetchWishlists(false);
      if (activeWishlistId) {
        fetchActiveWishlistProperties();
        fetchMembers();
      }
    };
    window.addEventListener("wishlist-membership-updated", handleMembershipChanged);
    return () => window.removeEventListener("wishlist-membership-updated", handleMembershipChanged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeWishlistId]);

  const handleCreateWishlist = async () => {
    if (!newWishlistName.trim()) return;
    setIsCreatingWishlist(true);
    setCreateWishlistError(null);
    try {
      const newWL = await createWishlist(newWishlistName.trim());
      setCreateModalOpen(false);
      setNewWishlistName("");
      await fetchWishlists(false);
      setActiveWishlistId(newWL.id);
      setActiveWishlistName(newWL.name);
    } catch (err) {
      setCreateWishlistError(err instanceof Error ? err.message : "Failed to create wishlist.");
    } finally {
      setIsCreatingWishlist(false);
    }
  };

  const handleRemove = async (id: string | number) => {
    if (!activeWishlistId) return;
    setRemovingId(id);
    try {
      await removePropertyFromWishlist(activeWishlistId, String(id));
      setPropertyMembership(activeWishlistId, id, false);
      window.dispatchEvent(new Event("wishlist-membership-updated"));
      await fetchActiveWishlistProperties();
      setToastMessage("Property removed from wishlist.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      setToastMessage("Failed to remove property.");
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setRemovingId(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeWishlistId || isSendingMessage) return;

    const content = newMessageText.trim();
    setIsSendingMessage(true);
    setNewMessageText("");

    try {
      const createdMsg = await sendWishlistMessage(activeWishlistId, content);
      setMessages((prev) => [...prev, createdMsg]);
    } catch (err) {
      setToastMessage("Failed to send message.");
      setTimeout(() => setToastMessage(null), 3000);
      setNewMessageText(content);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!activeWishlistId || !isOwner || deletingMessageId) return;
    setDeletingMessageId(messageId);
    try {
      await deleteWishlistMessage(activeWishlistId, messageId);
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      setToastMessage("Message deleted.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch {
      setToastMessage("Failed to delete message.");
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setDeletingMessageId(null);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!activeWishlistId || !isOwner || removingMemberId) return;
    setRemovingMemberId(userId);
    try {
      await removeWishlistMember(activeWishlistId, userId);
      setMembers((prev) => prev.filter((m) => m.user_id !== userId));
      setToastMessage("Member removed.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to remove member.";
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setRemovingMemberId(null);
    }
  };

  const filteredItems = wishlistProperties;

  const parseComment = (commentString?: string) => {
    if (!commentString) return null;
    const parts = commentString.split(":");
    if (parts.length < 2) return { name: "Guest", text: commentString.replace(/"/g, "") };
    return { name: parts[0].trim(), text: parts[1].replace(/"/g, "").trim() };
  };

  const getCommenterAvatar = (name: string) => {
    const lowercaseName = name.toLowerCase();
    if (lowercaseName.includes("omar")) return "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80";
    else if (lowercaseName.includes("nour") || lowercaseName.includes("sara") || lowercaseName.includes("farida") || lowercaseName.includes("habiba")) return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80";
    return "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80";
  };

  return (
    <div className="min-h-screen flex flex-row premium-dashboard bg-[#F4EBE1] overflow-hidden h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');

        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .serif-title {
          font-family: 'Playfair Display', 'Georgia', serif;
        }
      `}</style>

      <main className="flex-1 flex flex-row bg-[#F4EBE1] overflow-hidden h-screen">

        <div className="flex-1 flex flex-col overflow-hidden h-full">
          <Navbar bgColor="bg-[#F4EBE1]" />

          <div className="flex-1 overflow-y-auto px-8 pt-8 pb-16 transition-all duration-300">
            {loadingWishlists ? (
              <div className="flex-1 flex flex-col items-center justify-center py-32 text-center">
                <Loader2 className="w-10 h-10 animate-spin text-[#C5A572] mb-4" />
                <p className="text-sm font-semibold text-[#1B2A41]">Curating your wishlists...</p>
              </div>
            ) : wishlistsError ? (
              <div className="flex-1 flex flex-col items-center justify-center py-32 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-lg font-bold text-[#1B2A41] mb-1">Failed to load wishlists</h3>
                <p className="text-sm text-red-500 mb-6">{wishlistsError}</p>
                <button
                  onClick={() => fetchWishlists()}
                  className="px-6 py-2.5 bg-[#1B2A41] text-white rounded-xl text-sm font-semibold hover:bg-[#243652] transition-colors cursor-pointer flex items-center gap-1.5 mx-auto"
                >
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </div>
            ) : wishlists.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-32 text-center">
                <div className="w-16 h-16 rounded-full bg-[#1B2A41]/5 flex items-center justify-center mb-4">
                  <Heart className="w-8 h-8 text-[#C5A572] stroke-1" />
                </div>
                <h3 className="text-lg font-bold text-[#1B2A41] mb-1">No wishlists found</h3>
                <p className="text-sm text-[#5E6470] max-w-sm mb-6">
                  Create a wishlist collection to organize and share your favorite Mediterranean retreats.
                </p>
                <button
                  onClick={() => setCreateModalOpen(true)}
                  className="bg-[#1B2A41] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#243652] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Create Wishlist
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-8">
                  <div className="space-y-2">
                    <h1 className="serif-title text-[38px] font-semibold text-[#1B2A41] leading-tight transition-all duration-300">
                      {chatOpen ? (activeWishlistName || "Your Collection") : "Your Curated Wishlist"}
                    </h1>
                    <p className="text-[#5E6470] text-[14px]">
                      {chatOpen
                        ? `${wishlistProperties.length} ${wishlistProperties.length === 1 ? "place" : "places"} saved in this collection`
                        : "Manage your saved Mediterranean retreats and seasonal collections."}
                    </p>
                  </div>

              <div className="flex items-center gap-3 pt-1 flex-wrap">
                {!(activeWishlistName === "Saved" || activeWishlistName === "My Wishlist") && (
                  <>
                    <button
                      onClick={() => setChatOpen(!chatOpen)}
                      className={`flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-semibold border transition-all duration-300 shadow-sm cursor-pointer ${
                        chatOpen
                          ? "bg-[#1B2A41] text-white border-[#1B2A41]"
                          : "bg-white border-[#1B2A41] text-[#1B2A41] hover:bg-gray-50"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      Chat
                    </button>
                    <button
                      onClick={() => setShareOpen(true)}
                      className="flex items-center gap-2 px-5 py-2 bg-white border border-[#1B2A41] text-[#1B2A41] rounded-full text-[13px] font-semibold hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 text-[#1B2A41]" />
                      Share Collection
                    </button>
                  </>
                )}
                <button
                  onClick={handleCompareClick}
                  className={`px-5 py-2 rounded-full text-[13px] font-semibold border transition-all duration-300 shadow-sm cursor-pointer ${
                    selectedIds.size >= 2
                      ? "bg-[#1B2A41] text-white border-[#1B2A41]"
                      : "bg-white border-[#1B2A41] text-[#1B2A41] hover:bg-gray-50"
                  }`}
                >
                  Compare {selectedIds.size > 0 && `(${selectedIds.size})`}
                </button>
                <button
                  onClick={() => setCreateModalOpen(true)}
                  className="flex items-center gap-2 px-5 py-2 bg-white border border-[#C5A572] text-[#C5A572] rounded-full text-[13px] font-semibold hover:bg-amber-50/40 transition-colors shadow-sm cursor-pointer"
                >
                  <Plus className="w-4.5 h-4.5 text-[#C5A572]" />
                  Create Wishlist
                </button>
              </div>
            </div>

            {chatOpen ? (
              wishlistProperties.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-[#1B2A41]/5 flex items-center justify-center mb-4">
                    <Heart className="w-8 h-8 text-[#C5A572] stroke-1" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1B2A41] mb-1">Nothing saved here yet</h3>
                  <p className="text-sm text-[#5E6470] max-w-sm">
                    Add places to "{activeWishlistName}" to start chatting about them.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
                  {wishlistProperties.slice(0, 2).map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-[24px] overflow-hidden shadow-sm hover:shadow-md border border-[#1B2A41]/5 flex flex-col group"
                    >
                      <div className="relative h-[190px] overflow-hidden shrink-0">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        ) : (
                          <ImagePlaceholder />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/5 pointer-events-none" />

                        <span className="absolute bottom-3 left-3 bg-[#3B82F6] text-white text-[9px] font-bold px-2.5 py-1 rounded tracking-wider uppercase">
                          SELECTED
                        </span>

                        <div className="absolute bottom-3 right-3 bg-[#C5A572] text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                          <Star className="w-3 h-3 fill-white text-white" />
                          <span>{item.rating.toFixed(1)}</span>
                        </div>

                        <button className="absolute top-3 right-3 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md cursor-pointer">
                          <Heart className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
                        </button>
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-bold text-[#1B2A41] text-[15px] leading-tight mb-1">
                          {item.title}
                        </h3>

                        <div className="flex items-center justify-between text-[#5E6470] text-[11.5px] mb-3 gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
                            <span className="truncate">{item.location}</span>
                          </div>
                          <div className="text-[#1B2A41] font-extrabold text-[15px] leading-tight">
                            EGP {item.price.toLocaleString()} <span className="text-[10px] text-[#5E6470] font-medium">/ night</span>
                          </div>
                        </div>

                        <div className="bg-[#FAF7F2] rounded-xl p-3.5 text-[11.5px] text-[#5E6470] space-y-2 border border-gray-100 flex-1">
                          <p className="flex items-center gap-2">
                            <span className="text-[#C5A572] font-extrabold text-sm">.</span>
                            {item.beds} Bedrooms{item.baths ? ` . ${item.baths} Baths` : ""}
                          </p>
                          {item.pool && (
                            <p className="flex items-center gap-2">
                              <span className="text-[#C5A572] font-extrabold text-sm">.</span>
                              Private Pool
                            </p>
                          )}
                          <p className="flex items-center gap-2">
                            <span className="text-[#C5A572] font-extrabold text-sm">.</span>
                            {item.availabilityStatus === "anytime" || !item.availability
                              ? "Available Anytime"
                              : item.availability}
                          </p>
                        </div>

                        <button
                          onClick={() => router.push(`${basePath}/property/${item.id}`)}
                          className={
                            idx === 0
                              ? "w-full border border-[#1B2A41] text-[#1B2A41] hover:bg-gray-50 text-[11px] font-bold py-3.5 rounded-xl uppercase tracking-wider transition-colors mt-4 shadow-sm cursor-pointer"
                              : "w-full bg-[#C5A572] hover:bg-[#b59562] text-[#1B2A41] text-[11px] font-extrabold py-3.5 rounded-xl uppercase tracking-wider transition-colors mt-4 shadow-sm cursor-pointer"
                          }
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <>
                <div className="mb-8">
                  <div className="flex items-center overflow-x-auto scrollbar-none gap-8 border-b border-[#1B2A41]/10 pb-0.5">
                    {wishlists.map((wl) => {
                      const isActive = activeWishlistId === wl.id;
                      const isDeletable = wl.name !== "Saved" && wl.name !== "My Wishlist";
                      return (
                        <div
                          key={wl.id}
                          onClick={() => {
                            setActiveWishlistId(wl.id);
                            setActiveWishlistName(wl.name);
                          }}
                          className={`pb-4 text-[14px] font-semibold transition-all relative shrink-0 cursor-pointer flex items-center gap-1.5 ${
                            isActive
                              ? "text-[#1B2A41]"
                              : "text-[#5E6470] hover:text-[#1B2A41]"
                          }`}
                        >
                          <span>{wl.name}</span>
                          {isDeletable && (
                            <span
                              role="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteWishlistError(null);
                                setDeletingWishlist(wl);
                              }}
                              title={`Delete "${wl.name}"`}
                              className="inline-flex items-center justify-center w-4 h-4 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </span>
                          )}
                          {isActive && (
                            <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C5A572] rounded-full" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {loadingProperties ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-[#C5A572] mb-3" />
                    <p className="text-sm text-[#5E6470]">Loading properties...</p>
                  </div>
                ) : propertiesError ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                    <AlertCircle className="w-8 h-8 text-red-500 mb-3" />
                    <p className="text-sm text-red-500 mb-3">{propertiesError}</p>
                    <button
                      onClick={fetchActiveWishlistProperties}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[#1B2A41] text-white rounded-xl text-xs font-semibold hover:bg-[#243652] transition-colors mx-auto"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Retry
                    </button>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-[#1B2A41]/5 flex items-center justify-center mb-4">
                      <Heart className="w-8 h-8 text-[#C5A572] stroke-1" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1B2A41] mb-1">No saved items</h3>
                    <p className="text-sm text-[#5E6470] max-w-sm mb-6">
                      Explore Mediterranean villas, lofts and retreats to add them to your curated wishlist.
                    </p>
                    <button
                      onClick={() => router.push(`${basePath}/search`)}
                      className="bg-[#1B2A41] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#243652] transition-colors cursor-pointer"
                    >
                      Explore Retreats
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                    {filteredItems.map((item) => {
                      const commentData = parseComment(item.comment);
                      const isRemoving = removingId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`bg-white rounded-[24px] overflow-hidden shadow-sm hover:shadow-md border border-[#1B2A41]/5 flex flex-col group transition-all duration-300 ${
                            isRemoving ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
                          }`}
                        >
                          <div className="relative h-[190px] overflow-hidden shrink-0">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                className="object-cover group-hover:scale-105 transition-transform duration-700"
                              />
                            ) : (
                              <ImagePlaceholder />
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/5 pointer-events-none" />

                            {item.badge && (
                              <span className="absolute bottom-3 left-3 bg-[#C5A572] text-white text-[9px] font-bold px-2.5 py-1 rounded tracking-wider uppercase">
                                {item.badge}
                              </span>
                            )}

                            <div className="absolute bottom-3 right-3 bg-[#C5A572] text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                              <Star className="w-3 h-3 fill-white text-white" />
                              <span>{item.rating.toFixed(1)}</span>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleSelect(item.id);
                              }}
                              className={`absolute top-3 left-3 w-8.5 h-8.5 rounded-full flex items-center justify-center shadow-md border-2 transition-all duration-200 cursor-pointer z-10 ${
                                selectedIds.has(item.id)
                                  ? "bg-[#1B2A41] border-[#1B2A41] text-[#C5A572]"
                                  : "bg-white/80 backdrop-blur-sm border-white text-transparent hover:bg-white hover:border-[#1B2A41]/35 hover:text-gray-400"
                              }`}
                            >
                              <Check className="w-4.5 h-4.5 stroke-[3]" />
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemove(item.id);
                              }}
                              className="absolute top-3 right-3 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                            >
                              <Heart className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
                            </button>
                          </div>

                          <div className="p-5 flex-1 flex flex-col">
                            <h3 className="font-bold text-[#1B2A41] text-[15px] group-hover:text-[#C5A572] transition-colors leading-tight mb-1">
                              {item.title}
                            </h3>

                            <div className="flex items-center justify-between text-[#5E6470] text-[11.5px] mb-3 gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
                                <span className="truncate">{item.location}</span>
                              </div>
                            </div>

                            <div className="flex items-start justify-between mt-1 mb-4 gap-2">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] font-extrabold text-[#C5A572] tracking-wider uppercase">
                                  Availability
                                </span>
                                <span
                                  className={`text-[12.5px] font-bold leading-tight ${
                                    item.availabilityStatus === "limited"
                                      ? "text-red-500"
                                      : item.availabilityStatus === "anytime"
                                      ? "text-green-600 font-bold"
                                      : "text-[#1B2A41]"
                                  }`}
                                >
                                  {item.availabilityStatus === "limited"
                                    ? item.availability
                                    : item.availabilityStatus === "anytime"
                                    ? "Available Anytime"
                                    : item.availability || "Available"}
                                </span>
                              </div>

                              <div className="flex flex-col items-end gap-0.5 shrink-0">
                                <span className="text-[#1B2A41] font-extrabold text-[16px] leading-tight">
                                  EGP {item.price.toLocaleString()}
                                </span>
                                <span className="text-[#5E6470] text-[10px] font-medium">
                                  per/night
                                </span>
                              </div>
                            </div>

                            <button className="w-full bg-[#1B2A41] text-white hover:bg-[#243652] text-[11px] 
                            font-bold py-2.5 rounded-full uppercase tracking-wider transition-colors mb-4 
                            shadow-sm cursor-pointer">
                              Check Dates
                            </button>

                            <div className="flex items-center gap-4 text-[#5E6470] text-[11px] pb-4">
                              <div className="flex items-center gap-1.5">
                                <Bed className="w-3.5 h-3.5 stroke-[1.8]" />
                                <span>{item.beds} Beds</span>
                              </div>
                              {item.baths && (
                                <div className="flex items-center gap-1.5">
                                  <Bath className="w-3.5 h-3.5 stroke-[1.8]" />
                                  <span>{item.baths} Baths</span>
                                </div>
                              )}
                              {item.pool && (
                                <div className="flex items-center gap-1.5">
                                  <div className="w-3.5 h-3.5 bg-[#C5A572]/15 text-[#C5A572] rounded flex items-center justify-center font-bold text-[9px] scale-90">
                                    P
                                  </div>
                                  <span>Pool</span>
                                </div>
                              )}
                            </div>

                            {commentData && (
                              <div className="bg-[#F5ECE1]/60 rounded-[20px] p-2.5 px-3 flex items-center gap-2.5 mt-auto">
                                <div className="relative w-6.5 h-6.5 rounded-full overflow-hidden bg-gray-200 shrink-0 border border-gray-100">
                                  <Image
                                    src={getCommenterAvatar(commentData.name)}
                                    alt={commentData.name}
                                    fill
                                    sizes="26px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="text-[11px] text-[#5E6470] leading-snug">
                                  <span className="font-bold text-[#1B2A41]">
                                    {commentData.name}
                                  </span>
                                  : "{commentData.text}"
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
              </>
            )}

          </div>
        </div>

        <div
          className={`w-[400px] bg-white h-full border-l border-gray-100 flex flex-col shrink-0 transition-all duration-300 overflow-hidden ${
            chatOpen ? "mr-0 opacity-100" : "-mr-[400px] opacity-0 pointer-events-none"
          }`}
        >
            {/* ── Chat Header with Embedded Members ── */}
            <div className="p-4 border-b border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setChatOpen(false)}
                    className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#C5A572]" />
                  </button>
                  <div className="space-y-0.5">
                    <h3 className="text-[14px] font-extrabold text-[#1B2A41] leading-none">
                      {activeWishlistName || "Collection Chat"}
                    </h3>
                    <p className="text-[11px] text-[#5E6470] font-medium">
                      {members.length > 0
                        ? `${members.length} ${members.length === 1 ? "member" : "members"}`
                        : `${wishlistProperties.length} places`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShareOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF7F2] hover:bg-amber-50/50 border border-gray-200 text-[#1B2A41] rounded-full text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#C5A572]" />
                  <span>Invite</span>
                </button>
              </div>

              {/* ── Inline Members Bar in Sidebar ── */}
              <div className="bg-[#FAF7F2] rounded-2xl p-2.5 border border-gray-100">
                <div className="flex items-center justify-between mb-2 px-1">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C5A572]" />
                    <span className="text-[11px] font-bold text-[#1B2A41]">
                      Members ({members.length})
                    </span>
                  </div>
                  {loadingMembers && <Loader2 className="w-3 h-3 animate-spin text-[#C5A572]" />}
                </div>

                <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                  {members.length === 0 ? (
                    <p className="text-[10.5px] text-gray-400 px-1">
                      {loadingMembers ? "Loading members…" : "No members found"}
                    </p>
                  ) : (
                    members.map((m) => {
                      const initial = (m.name || "M").charAt(0).toUpperCase();
                      const isCollectionOwner = m.role === "owner";

                      return (
                        <div
                          key={m.user_id}
                          className="flex items-center justify-between py-1 px-1.5 rounded-lg hover:bg-white/60 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 rounded-full bg-[#1B2A41] text-white flex items-center justify-center text-[10px] font-bold shrink-0 uppercase shadow-xs">
                              {initial}
                            </div>
                            <span className="text-[11.5px] font-bold text-[#1B2A41] truncate max-w-[170px]">
                              {m.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isCollectionOwner ? (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#C5A572]/20 text-[#C5A572]">
                                Owner
                              </span>
                            ) : (
                              isOwner && (
                                <button
                                  onClick={() => handleRemoveMember(m.user_id)}
                                  disabled={removingMemberId === m.user_id}
                                  title="Remove member"
                                  className="text-gray-400 hover:text-red-600 p-0.5 rounded transition-colors cursor-pointer"
                                >
                                  {removingMemberId === m.user_id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <UserMinus className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {loadingMessages ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-6 h-6 animate-spin text-[#C5A572] mb-2" />
                  <p className="text-xs text-[#5E6470]">Loading conversation…</p>
                </div>
              ) : messagesError ? (
                <div className="py-12 text-center text-xs text-red-500">
                  <p>{messagesError}</p>
                  <button
                    onClick={fetchMessages}
                    className="mt-2 text-[#1B2A41] font-bold underline cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center text-[#5E6470]">
                  <MessageSquare className="w-8 h-8 stroke-1 text-[#C5A572] mb-2 opacity-60" />
                  <p className="text-xs font-semibold text-[#1B2A41]">No messages yet</p>
                  <p className="text-[11px] max-w-[220px] mt-1 text-gray-400">
                    Start the group discussion with fellow collection members.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const initial = (msg.sender_name || "M").charAt(0).toUpperCase();
                  const dateStr = msg.created_at
                    ? new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : "";

                  return (
                    <div key={msg.id} className="flex items-start gap-2.5 group relative">
                      <div className="w-7 h-7 rounded-full bg-[#1B2A41] text-white flex items-center justify-center font-bold text-[10px] shrink-0 uppercase shadow-sm">
                        {initial}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1 pl-0.5">
                          <span className="font-bold text-[#1B2A41] text-[11px]">
                            {msg.sender_name || "Member"}
                          </span>
                          <span className="text-[9.5px] text-gray-400">{dateStr}</span>
                        </div>
                        <div className="bg-[#FAF7F2] border border-gray-100 rounded-2xl rounded-tl-none p-3 text-[12px] text-[#5E6470] leading-relaxed break-words relative">
                          <p>{msg.body || msg.content}</p>
                        </div>
                      </div>

                      {/* Collection Owner Delete Message Action */}
                      {isOwner && (
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          disabled={deletingMessageId === msg.id}
                          title="Delete message (Collection Owner)"
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-600 transition-opacity cursor-pointer shrink-0 mt-2"
                        >
                          {deletingMessageId === msg.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-3 border-t border-gray-100 bg-white">
              <form onSubmit={handleSendMessage} className="border border-gray-200 bg-white rounded-full flex items-center pl-4 pr-1.5 py-1">
                <input
                  type="text"
                  placeholder="Type a message to group…"
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  disabled={isSendingMessage}
                  className="flex-1 bg-transparent border-none outline-none text-xs text-gray-700 placeholder-gray-400 py-2.5"
                />
                <button
                  type="submit"
                  disabled={isSendingMessage || !newMessageText.trim()}
                  className="w-8 h-8 rounded-full bg-[#1B2A41] hover:bg-[#243652] disabled:opacity-40 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  {isSendingMessage ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-white" />
                  )}
                </button>
              </form>
            </div>

          </div>
      </main>

      {shareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
          style={{
            backgroundColor: "rgba(26, 28, 29, 0.17)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)"
          }}
          onClick={() => setShareOpen(false)}
        >
          <div
            className="bg-white rounded-[28px] w-[370px] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-[#ffffff] flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
  <Image src={sahelyLogo} alt="Sahely logo" width={24} height={24} className="object-contain" />
</div>
                <div>
                  <h3 className="font-bold text-[#1B2A41] text-[15px] leading-tight">
                    {activeWishlistName || "Your Collection"}
                  </h3>
                  <p className="text-[#5E6470] text-[11px] font-semibold mt-0.5">
                    {wishlistProperties.length} {wishlistProperties.length === 1 ? "place" : "places"} - shareable link
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShareOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0 mt-0.5"
              >
                <X className="w-4.5 h-4.5 text-[#5E6470]" />
              </button>
            </div>

            <div className="flex items-center gap-2 bg-[#FAF7F2] border border-gray-100 rounded-2xl px-4 py-3 mb-5">
              <Link2 className="w-4 h-4 text-[#5E6470] shrink-0" />
              <span className="flex-1 text-[11.5px] text-[#5E6470] truncate font-medium">
                {loadingShareUrl ? "Generating share link…" : shareUrl}
              </span>
              <button
                onClick={handleCopyLink}
                disabled={loadingShareUrl}
                className="text-[11.5px] font-bold text-[#1B2A41] hover:text-[#C5A572] transition-colors shrink-0 cursor-pointer flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  "Copy"
                )}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 mb-5.5 px-0.5">
              <div className="flex flex-col items-center gap-1.5">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shadow-sm shrink-0"
                >
                  <FaWhatsapp className="w-[22px] h-[22px] text-white" />
                </a>
                <span className="text-[#5E6470] text-[10.5px] font-semibold text-center leading-normal">
                  Whatsapp
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <button
                  onClick={handleCopyLink}
                  className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#F77737] via-[#E1306C] to-[#833AB4] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shadow-sm shrink-0"
                >
                  <FaInstagram className="w-[20px] h-[20px] text-white" />
                </button>
                <span className="text-[#5E6470] text-[10.5px] font-semibold text-center leading-normal">
                  Instagram
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <button
                  onClick={handleCopyLink}
                  className="w-12 h-12 rounded-full bg-[#1B2A41] flex items-center justify-center hover:bg-[#243652] transition-colors cursor-pointer shadow-sm shrink-0"
                >
                  <Upload className="w-[20px] h-[20px] text-white" />
                </button>
                <span className="text-[#5E6470] text-[10.5px] font-semibold text-center leading-normal whitespace-nowrap">
                  Telegram/Send
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <button
                  onClick={handleNativeShare}
                  className="w-12 h-12 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] flex items-center justify-center transition-colors cursor-pointer shadow-sm shrink-0"
                >
                  <MoreHorizontal className="w-[20px] h-[20px] text-[#5E6470]" />
                </button>
                <span className="text-[#5E6470] text-[10.5px] font-semibold text-center leading-normal">
                  More
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#FFF9EC] border border-[#FFF3D6]/35 rounded-[18px] pl-4 pr-3 py-2.5 mb-5.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]">
              <span className="text-[#1B2A41] text-[11px] font-bold">
                {copiedInvite ? "Invite link copied!" : "Invite friends to add & vote on places"}
              </span>
              <button
                onClick={handleInvite}
                className="bg-[#C5A572] hover:bg-[#B39362] text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-full transition-colors cursor-pointer shadow-sm"
              >
                {copiedInvite ? "Copied!" : "Invite"}
              </button>
            </div>

            <button
              onClick={() => setShareOpen(false)}
              className="w-full bg-[#1B2A41] hover:bg-[#243652] text-white font-bold py-3.5 rounded-2xl text-[13.5px] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {compareOpen && (
        <CompareCollection
          properties={comparedProperties}
          collectionName={activeWishlistName}
          onClose={() => setCompareOpen(false)}
          isLoading={loadingCompare}
          error={compareError}
        />
      )}

      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
          style={{
            backgroundColor: "rgba(26, 28, 29, 0.17)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)"
          }}
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="bg-white rounded-[28px] w-[370px] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="font-bold text-[#1B2A41] text-[17px] leading-tight">
                  Create New Wishlist
                </h3>
                <p className="text-[#5E6470] text-[11px] font-semibold mt-0.5">
                  Organize your curated stays
                </p>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4.5 h-4.5 text-[#5E6470]" />
              </button>
            </div>

            {createWishlistError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl mb-4">
                {createWishlistError}
              </div>
            )}

            <input
              type="text"
              placeholder="e.g. Summer 2026, Honeymoon"
              value={newWishlistName}
              onChange={(e) => setNewWishlistName(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] mb-5 text-[#1B2A41]"
              disabled={isCreatingWishlist}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setCreateModalOpen(false)}
                className="flex-1 border border-gray-200 text-[#5E6470] font-bold py-3.5 rounded-2xl text-[13px] transition-colors cursor-pointer"
                disabled={isCreatingWishlist}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateWishlist}
                className="flex-1 bg-[#1B2A41] hover:bg-[#243652] text-white font-bold py-3.5 rounded-2xl text-[13px] transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                disabled={isCreatingWishlist || !newWishlistName.trim()}
              >
                {isCreatingWishlist && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {deletingWishlist && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
          style={{
            backgroundColor: "rgba(26, 28, 29, 0.17)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}
          onClick={() => setDeletingWishlist(null)}
        >
          <div
            className="bg-white rounded-[28px] w-[370px] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-[#1B2A41] text-[17px] leading-tight">
                  Delete Collection?
                </h3>
                <p className="text-[#5E6470] text-[12px] font-semibold mt-1">
                  Are you sure you want to delete <span className="text-[#1B2A41] font-bold">"{deletingWishlist.name}"</span>? This cannot be undone.
                </p>
              </div>
              <button
                onClick={() => setDeletingWishlist(null)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4.5 h-4.5 text-[#5E6470]" />
              </button>
            </div>

            {deleteWishlistError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl mb-4">
                {deleteWishlistError}
              </div>
            )}

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setDeletingWishlist(null)}
                className="flex-1 border border-gray-200 text-[#5E6470] font-bold py-3.5 rounded-2xl text-[13px] hover:bg-gray-50 transition-colors cursor-pointer"
                disabled={isDeletingWishlist}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!deletingWishlist) return;
                  setIsDeletingWishlist(true);
                  setDeleteWishlistError(null);
                  try {
                    await deleteWishlist(deletingWishlist.id);
                    setDeletingWishlist(null);
                    await fetchWishlists(true);
                    setToastMessage(`Collection "${deletingWishlist.name}" deleted.`);
                    setTimeout(() => setToastMessage(null), 3000);
                  } catch (err) {
                    setDeleteWishlistError(err instanceof Error ? err.message : "Failed to delete collection.");
                  } finally {
                    setIsDeletingWishlist(false);
                  }
                }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-2xl text-[13px] transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                disabled={isDeletingWishlist}
              >
                {isDeletingWishlist && <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1B2A41] text-[#C5A572] border border-[#C5A572]/30 px-6 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 animate-fade-in">
          <span className="font-bold text-[13px]">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
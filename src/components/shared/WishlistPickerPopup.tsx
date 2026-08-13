"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Check, Plus, Loader2 } from "lucide-react";
import {
  createWishlist,
  addPropertyToWishlist,
  removePropertyFromWishlist,
  WishlistSummary,
} from "@/src/lib/api/wishlists";
import {
  getWishlistMembership,
  setPropertyMembership,
  getOrCreateDefaultWishlistId,
} from "@/src/lib/api/wishlistMembership";

interface WishlistPickerPopupProps {
  propertyId: string | number;
  propertyTitle?: string;
  onClose: () => void;
  onChanged?: () => void;
}

export default function WishlistPickerPopup({
  propertyId,
  propertyTitle,
  onClose,
  onChanged,
}: WishlistPickerPopupProps) {
  const [mounted, setMounted] = useState(false);
  const [wishlists, setWishlists] = useState<WishlistSummary[]>([]);
  const [memberOf, setMemberOf] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [creatingLoading, setCreatingLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { wishlists: wl, membership } = await getWishlistMembership(true);
      setWishlists(wl);
      const ids = new Set<string>();
      Object.entries(membership).forEach(([wlId, propSet]) => {
        if (propSet.has(String(propertyId))) ids.add(wlId);
      });
      setMemberOf(ids);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load wishlists.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyId]);

  const toggleWishlist = async (wl: WishlistSummary) => {
    if (pendingId) return;
    setPendingId(wl.id);
    const isMember = memberOf.has(wl.id);
    try {
      if (isMember) {
        await removePropertyFromWishlist(wl.id, String(propertyId));
        setMemberOf((prev) => {
          const next = new Set(prev);
          next.delete(wl.id);
          return next;
        });
      } else {
        await addPropertyToWishlist(wl.id, String(propertyId));
        setMemberOf((prev) => new Set(prev).add(wl.id));

        // Auto-sync to Default ("Saved") collection on ADD only
        try {
          const defaultWishlistId = await getOrCreateDefaultWishlistId();
          if (wl.id !== defaultWishlistId) {
            await addPropertyToWishlist(defaultWishlistId, String(propertyId));
            setPropertyMembership(defaultWishlistId, propertyId, true);
          }
        } catch {
          // Ignore auto-sync failure to keep primary collection add intact
        }
      }
      setPropertyMembership(wl.id, propertyId, !isMember);
      window.dispatchEvent(new Event("wishlist-membership-updated"));
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update wishlist.");
    } finally {
      setPendingId(null);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreatingLoading(true);
    setError(null);
    try {
      const wl = await createWishlist(newName.trim());
      setWishlists((prev) => [...prev, wl]);
      setNewName("");
      setCreating(false);
      await toggleWishlist(wl); // auto-add the property to the new wishlist
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create wishlist.");
    } finally {
      setCreatingLoading(false);
    }
  };

  if (!mounted) return null;

  const content = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center animate-fade-in"
      style={{
        backgroundColor: "rgba(26, 28, 29, 0.17)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[28px] w-[360px] max-h-[80vh] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-gray-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="min-w-0">
            <h3 className="font-bold text-[#1B2A41] text-[16px] leading-tight">
              Save to wishlist
            </h3>
            {propertyTitle && (
              <p className="text-[#5E6470] text-[11px] font-semibold mt-0.5 truncate">
                {propertyTitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5 text-[#5E6470]" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl mb-3">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-1.5 mb-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-[#C5A572]" />
            </div>
          ) : (() => {
            const customWishlists = wishlists.filter(
              (wl) => wl.name !== "Saved" && wl.name !== "My Wishlist"
            );
            if (customWishlists.length === 0) {
              return (
                <p className="text-sm text-[#5E6470] text-center py-6">
                  No custom collections yet — create your first one below.
                </p>
              );
            }
            return customWishlists.map((wl) => {
              const isMember = memberOf.has(wl.id);
              const isPending = pendingId === wl.id;
              return (
                <button
                  key={wl.id}
                  onClick={() => toggleWishlist(wl)}
                  disabled={isPending}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border transition-colors text-left cursor-pointer disabled:opacity-60 ${
                    isMember
                      ? "bg-[#1B2A41] border-[#1B2A41] text-white"
                      : "bg-white border-gray-200 text-[#1B2A41] hover:bg-gray-50"
                  }`}
                >
                  <span className="text-[13px] font-semibold truncate">{wl.name}</span>
                  {isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : isMember ? (
                    <Check className="w-4 h-4 shrink-0" />
                  ) : null}
                </button>
              );
            });
          })()}
        </div>

        {creating ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              placeholder="Wishlist name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#C5A572] text-[#1B2A41]"
              disabled={creatingLoading}
            />
            <button
              onClick={handleCreate}
              disabled={creatingLoading || !newName.trim()}
              className="bg-[#1B2A41] text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-[#243652] transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
            >
              {creatingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="w-full flex items-center justify-center gap-1.5 border border-[#C5A572] text-[#C5A572] rounded-xl py-2.5 text-[12.5px] font-bold hover:bg-amber-50/40 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Create Wishlist
          </button>
        )}
      </div>
    </div>
  );

  // Portal to <body> so it isn't clipped/mispositioned by any transformed
  // ancestor (e.g. the Search page's card has `transform: translateY(...)` on hover).
  return createPortal(content, document.body);
}
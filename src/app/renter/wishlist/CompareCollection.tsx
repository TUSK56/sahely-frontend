"use client";

import React from "react";
import { Star, X, Loader2 } from "lucide-react";
import { WishlistItem } from "@/src/lib/wishlistStore";
import { useCurrency } from "@/src/features/context/CurrencyContext";

interface CompareCollectionProps {
  properties: WishlistItem[];
  onClose: () => void;
  collectionName?: string;
  isLoading?: boolean;
  error?: string | null;
}

interface CommentItem {
  propertyName: string;
  propertyId: string | number;
  name: string;
  text: string;
  avatar: string;
  initials: string;
}

const getCommenterAvatar = (name: string) => {
  const lowercaseName = name.toLowerCase();
  if (lowercaseName.includes("omar")) {
    return "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80";
  } else if (
    lowercaseName.includes("nour") ||
    lowercaseName.includes("sara") ||
    lowercaseName.includes("farida") ||
    lowercaseName.includes("habiba")
  ) {
    return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80";
  }
  return "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80";
};

const parseComment = (commentString?: string) => {
  if (!commentString) return null;
  const parts = commentString.split(":");
  if (parts.length < 2) {
    return {
      name: "GUEST",
      text: commentString.replace(/['"]/g, "").trim(),
    };
  }
  return {
    name: parts[0].trim().toUpperCase(),
    text: parts.slice(1).join(":").replace(/['"]/g, "").trim(),
  };
};

const getShortName = (title: string) => {
  const words = title.split(" ");
  return words[0].toUpperCase();
};

export default function CompareCollection({
  properties,
  onClose,
  collectionName = "BEACH TRIP 2026",
  isLoading = false,
  error = null,
}: CompareCollectionProps) {
  const { formatPrice } = useCurrency();
  // Merge comments from all selected properties
  const comparedComments: CommentItem[] = [];
  properties.forEach((p) => {
    if (p.comment) {
      const parsed = parseComment(p.comment);
      if (parsed) {
        const initials = parsed.name.substring(0, 2).toUpperCase();
        const avatar = getCommenterAvatar(parsed.name);
        comparedComments.push({
          propertyName: p.title,
          propertyId: p.id,
          name: parsed.name,
          text: parsed.text,
          avatar,
          initials,
        });
      }
    }
  });

  const rows = [
    {
      label: "Location",
      getValue: (p: WishlistItem) => p.location,
    },
    {
      label: "Type",
      getValue: (p: WishlistItem) => {
        const titleLower = p.title.toLowerCase();
        const catLower = (p.category || "").toLowerCase();
        if (titleLower.includes("villa") || catLower.includes("villa")) return "Villa";
        if (titleLower.includes("loft") || catLower.includes("loft")) return "Loft";
        if (titleLower.includes("chalet") || catLower.includes("chalet")) return "Chalet";
        if (titleLower.includes("penthouse") || catLower.includes("penthouse")) return "Penthouse";
        if (titleLower.includes("suite") || catLower.includes("suite")) return "Suite";
        if (titleLower.includes("mansion") || catLower.includes("mansion")) return "Mansion";
        return "Apartment";
      },
    },
    {
      label: "Rating",
      getValue: (p: WishlistItem) => (
        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
          <span className="font-bold text-[#1B2A41]">{p.rating.toFixed(1)}</span>
        </div>
      ),
    },
    {
      label: "Bedrooms · Beds",
      getValue: (p: WishlistItem) => {
        const bedsCount = p.beds || 3;
        return `${bedsCount} bdr · ${bedsCount + 2} beds`;
      },
    },
    {
      label: "Bathrooms",
      getValue: (p: WishlistItem) => `${p.baths || 2} Baths`,
    },
    {
      label: "View",
      getValue: (p: WishlistItem) => {
        const titleLower = p.title.toLowerCase();
        if (titleLower.includes("sea") || titleLower.includes("azur") || titleLower.includes("horizon") || titleLower.includes("ocean")) {
          return "Sea view";
        }
        if (titleLower.includes("lagoon") || titleLower.includes("sanctuary")) {
          return "Lagoon view";
        }
        if (titleLower.includes("dune") || titleLower.includes("golden")) {
          return "Dune view";
        }
        if (titleLower.includes("pool") || titleLower.includes("paradise")) {
          return "Pool view";
        }
        return "Sea view";
      },
    },
    {
      label: "Pool",
      getValue: (p: WishlistItem) => (
        <span className={p.pool ? "text-green-600 font-semibold" : "text-gray-400"}>
          {p.pool ? "✓ Available" : "× Not Available"}
        </span>
      ),
    },
    {
      label: "Amenities",
      getValue: (p: WishlistItem) => {
        return p.pool ? "Private Pool, WiFi, AC, Beach Access" : "WiFi, AC, Beach Access";
      },
    },
    {
      label: "Availability",
      getValue: (p: WishlistItem) => {
        if (p.availabilityStatus === "anytime" || !p.availability) return "Available Anytime";
        return p.availability;
      },
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 animate-fade-in"
      style={{
        backgroundColor: "rgba(26, 28, 29, 0.17)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        className="bg-[#FAFAF8] rounded-[32px] w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-[0_24px_64px_rgba(27,42,65,0.18)] border border-[#1B2A41]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-8 py-5 border-b border-[#1B2A41]/10 flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="serif-title text-[24px] font-bold text-[#1B2A41] leading-tight">
              Compare Collection
            </h2>
            <p className="text-[12px] text-[#5E6470] font-bold tracking-wider uppercase mt-0.5">
              {collectionName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#1B2A41]/5 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X className="w-6 h-6 text-[#1B2A41]" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
          {isLoading && (
            <div className="absolute inset-0 bg-[#FAFAF8]/85 backdrop-blur-[2px] z-50 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-10 h-10 animate-spin text-[#C5A572]" />
              <p className="text-sm font-semibold text-[#1B2A41]">Comparing stays...</p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 bg-[#FAFAF8]/95 z-50 flex flex-col items-center justify-center p-6 text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                <X className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-[#1B2A41]">Comparison Failed</h4>
                <p className="text-xs text-[#5E6470] max-w-xs">{error}</p>
              </div>
              <button
                onClick={onClose}
                className="px-5 py-2.5 bg-[#1B2A41] text-white rounded-xl text-xs font-semibold hover:bg-[#243652] transition-colors"
              >
                Go Back
              </button>
            </div>
          )}

          {/* Main Comparison Table Area */}
          <div className="flex-1 overflow-x-auto overflow-y-auto p-8">
            <div className="min-w-max">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#1B2A41]/10 bg-white">
                    {/* Empty top-left cell */}
                    <th className="py-6 px-6 w-[200px] sticky left-0 z-30 bg-white border-r border-[#1B2A41]/5"></th>
                    {properties.map((p) => {
                      const shortName = getShortName(p.title);
                      return (
                        <th
                          key={p.id}
                          className="py-6 px-6 w-[320px] max-w-[320px] bg-white align-top"
                        >
                          {/* Cover Image + Overlaid Name */}
                          <div className="relative h-[180px] rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-[#1B2A41]/5 mb-4 bg-white group">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/90 via-[#1B2A41]/20 to-transparent pointer-events-none" />
                            <div className="absolute bottom-4 left-5 right-5 z-10">
                              <h3 className="font-bold text-white text-[18px] leading-tight block truncate">
                                {p.title}
                              </h3>
                            </div>
                          </div>

                          {/* Price */}
                          <div className="mb-3 px-1">
                            <span className="text-[#C5A572] font-extrabold text-[16px]">
                              {formatPrice(p.price)}
                            </span>
                            <span className="text-[12px] font-medium text-[#5E6470]"> / night</span>
                          </div>

                          {/* BOOK button */}
                          <button className="w-full bg-[#1B2A41] hover:bg-[#243652] text-white text-[12px] font-extrabold py-3.5 px-4 rounded-xl uppercase tracking-wider transition-colors cursor-pointer border border-[#1B2A41] shadow-sm">
                            BOOK {shortName}
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="text-[#1B2A41]">
                  {rows.map((row, idx) => {
                    const isAlt = idx % 2 === 1;
                    const bgClass = isAlt ? "bg-[#EAE5D5]" : "bg-white";
                    return (
                      <tr
                        key={row.label}
                        className={`${bgClass} transition-colors border-b border-[#1B2A41]/5`}
                      >
                        {/* Label column - sticky so it remains visible while scrolling horizontally */}
                        <td className="py-4 px-6 font-bold text-[#5E6470] text-[12px] uppercase tracking-wider sticky left-0 z-20 bg-inherit border-r border-[#1B2A41]/5">
                          {row.label}
                        </td>
                        {/* Value cells */}
                        {properties.map((p) => (
                          <td
                            key={p.id}
                            className="py-4 px-6 text-[13px] font-medium align-middle"
                          >
                            {row.getValue(p)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Collection Comments Panel (Rightmost) */}
          <div className="w-full md:w-[380px] shrink-0 border-t md:border-t-0 md:border-l border-[#1B2A41]/10 bg-white flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-[#1B2A41]/10 shrink-0 bg-white">
              <h3 className="text-[18px] font-bold text-[#1B2A41]">Collection comments</h3>
              <p className="text-[11px] text-[#C5A572] font-bold tracking-wider uppercase mt-1">
                {collectionName}
              </p>
            </div>

            {/* Comments list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
              {comparedComments.length === 0 ? (
                <div className="text-center text-sm text-[#5E6470] py-8">
                  No comments on these properties yet.
                </div>
              ) : (
                comparedComments.map((comment, index) => (
                  <div key={index} className="flex items-start gap-3">
                    {/* Circular avatar */}
                    {comment.avatar ? (
                      <div className="w-8.5 h-8.5 rounded-full overflow-hidden shrink-0 border border-gray-100 shadow-sm">
                        <img
                          src={comment.avatar}
                          alt={comment.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-8.5 h-8.5 rounded-full bg-[#1B2A41] text-[#C5A572] flex items-center justify-center font-bold text-[11px] shrink-0 shadow-sm">
                        {comment.initials}
                      </div>
                    )}

                    {/* Comment details */}
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-[#1B2A41] text-[11px] block uppercase tracking-wider mb-1.5">
                        {comment.name}
                      </span>

                      {/* Speech bubble */}
                      <div className="bg-[#EAE5D5] rounded-2xl rounded-tl-none p-3.5 text-[12.5px] text-[#1B2A41] leading-relaxed shadow-sm">
                        {comment.text}
                      </div>

                      {/* Property reference tag */}
                      <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#C5A572] font-bold uppercase tracking-widest pl-1">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C5A572]" />
                        <span>{comment.propertyName}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

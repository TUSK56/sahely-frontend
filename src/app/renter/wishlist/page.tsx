"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/src/components/layout/sidebar/sidebar";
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
} from "lucide-react";
import {
  getWishlist,
  removeFromWishlist,
  WishlistItem,
} from "@/src/lib/wishlistStore";

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [removingId, setRemovingId] = useState<string | number | null>(null);
  
  // Interactive Chat State
  const [chatOpen, setChatOpen] = useState(false);
  const [newMessageText, setNewMessageText] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "Nour",
      initials: "NR",
      color: "bg-emerald-500",
      text: "Agreed — and Lagoon sleeps one more. Worth the extra?"
    },
    {
      sender: "Omar",
      initials: "OM",
      color: "bg-amber-500",
      text: "Azure has the better pool but Lagoon is closer to the water."
    }
  ]);

  // Interactive Compare State
  const [compareOpen, setCompareOpen] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [compareComments, setCompareComments] = useState([
    {
      sender: "Omar",
      initials: "OM",
      color: "bg-amber-500",
      text: "Azure's free beach access seals it for me."
    },
    {
      sender: "Nour",
      initials: "NR",
      color: "bg-emerald-500",
      text: "True, but Lagoon is cheaper / night 😊"
    }
  ]);

  const categories = [
    "Summer '24 Retreats",
    "Honeymoon Villas",
    "Beachfront Lofts",
    "Family Reunions"
  ];

  const [activeCategory, setActiveCategory] = useState<string>("Summer '24 Retreats");

  useEffect(() => {
    const loadWishlist = () => {
      const wishlist = getWishlist();
      setItems(wishlist);
    };

    loadWishlist();
    window.addEventListener("wishlist-updated", loadWishlist);
    return () => {
      window.removeEventListener("wishlist-updated", loadWishlist);
    };
  }, []);

  const handleRemove = (id: string | number) => {
    setRemovingId(id);
    setTimeout(() => {
      removeFromWishlist(id);
      setRemovingId(null);
    }, 300);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;
    setMessages([...messages, { sender: "You", initials: "ME", color: "bg-[#1B2A41]", text: newMessageText }]);
    setNewMessageText("");
  };

  const getCategoryCount = (category: string) => items.filter(item => item.category === category).length;
  const filteredItems = items.filter(item => item.category === activeCategory);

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
    <div className="min-h-screen flex premium-dashboard" style={{ background: "#FAFAF8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
        
        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .serif-title {
          font-family: 'Playfair Display', 'Georgia', serif;
        }
      `}</style>
      
      <Sidebar />

      <main className="ml-[260px] flex-1 flex flex-row bg-[#F4EBE1] overflow-hidden h-screen">
        
        <div className="flex-1 flex flex-col overflow-hidden h-full">
          <Navbar bgColor="bg-[#F4EBE1]" />

          <div className="flex-1 overflow-y-auto px-8 pt-8 pb-16 transition-all duration-300">
            
            <div className="space-y-4 mb-8">
              <div className="space-y-2">
                <h1 className="serif-title text-[38px] font-semibold text-[#1B2A41] leading-tight transition-all duration-300">
                  {chatOpen || compareOpen ? "Beach Trip 2026" : "Your Curated Wishlist"}
                </h1>
                <p className="text-[#5E6470] text-[14px]">
                  {chatOpen || compareOpen 
                    ? "Curated collection for: You, Omar, Nour, and Sara" 
                    : "Manage your saved Mediterranean retreats and seasonal collections."}
                </p>
              </div>
              
              <div className="flex items-center gap-3 pt-1">
                <button 
                  onClick={() => { setChatOpen(!chatOpen); setCompareOpen(false); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-semibold border transition-all duration-300 shadow-sm cursor-pointer ${
                    chatOpen
                      ? "bg-[#1B2A41] text-white border-[#1B2A41]"
                      : "bg-white border-[#1B2A41] text-[#1B2A41] hover:bg-gray-50"
                  }`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  Chat
                </button>
                <button className="flex items-center gap-2 px-5 py-2 bg-white border border-[#1B2A41] text-[#1B2A41] rounded-full text-[13px] font-semibold hover:bg-gray-50 transition-colors shadow-sm cursor-pointer">
                  <Share2 className="w-4 h-4 text-[#1B2A41]" />
                  Share Collection
                </button>
                <button 
                  onClick={() => { setCompareOpen(!compareOpen); setChatOpen(false); }}
                  className={`px-5 py-2 rounded-full text-[13px] font-semibold border transition-all duration-300 shadow-sm cursor-pointer ${
                    compareOpen
                      ? "bg-[#1B2A41] text-white border-[#1B2A41]"
                      : "bg-white border-[#1B2A41] text-[#1B2A41] hover:bg-gray-50"
                  }`}
                >
                  Compare
                </button>
              </div>
            </div>

            {compareOpen ? (
              <div className="animate-fade-in space-y-6">
                {items.length === 0 ? (
                  <div className="bg-white rounded-[24px] p-8 text-center text-[#5E6470] border border-[#1B2A41]/5">
                    Add properties to your wishlist to compare them.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="flex flex-col group shadow-sm hover:shadow-md transition-shadow rounded-[24px]">
                        <div className="relative h-[240px] rounded-t-[24px] overflow-hidden shrink-0">
                          <img
                            src={items[0]?.image || "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80"}
                            alt={items[0]?.title || "Property"}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/90 via-[#1B2A41]/10 to-transparent pointer-events-none" />
                          <div className="absolute bottom-5 left-6 right-6">
                            <h3 className="font-bold text-white text-[24px] leading-tight mb-1">
                              {items[0]?.title || "Property"}
                            </h3>
                            <div className="text-[#C5A572] font-semibold text-[15px]">
                              EGP {(items[0]?.price || 0).toLocaleString()} <span className="text-[12px] font-medium text-white/80">/ night</span>
                            </div>
                          </div>
                        </div>
                        <button className="w-full bg-[#1B2A41] hover:bg-[#243652] text-white text-[13px] font-bold py-4.5 rounded-b-[24px] uppercase tracking-wider transition-colors cursor-pointer border-t border-[#1B2A41]">
                          BOOK {items[0]?.title?.split(" ")[0]?.toUpperCase() || "PROPERTY"}
                        </button>
                      </div>
                      
                      {items.length > 1 ? (
                        <div className="flex flex-col group shadow-sm hover:shadow-md transition-shadow rounded-[24px]">
                          <div className="relative h-[240px] rounded-t-[24px] overflow-hidden shrink-0">
                            <img
                              src={items[1]?.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80"}
                              alt={items[1]?.title || "Property"}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A41]/90 via-[#1B2A41]/10 to-transparent pointer-events-none" />
                            <div className="absolute bottom-5 left-6 right-6">
                              <h3 className="font-bold text-white text-[24px] leading-tight mb-1">
                                {items[1]?.title || "Property"}
                              </h3>
                              <div className="text-[#C5A572] font-semibold text-[15px]">
                                EGP {(items[1]?.price || 0).toLocaleString()} <span className="text-[12px] font-medium text-white/80">/ night</span>
                              </div>
                            </div>
                          </div>
                          <button className="w-full bg-[#C5A572] hover:bg-[#b59562] text-[#1B2A41] text-[13px] font-extrabold py-4.5 rounded-b-[24px] uppercase tracking-wider transition-colors cursor-pointer border-t border-[#C5A572]">
                            BOOK {items[1]?.title?.split(" ")[0]?.toUpperCase() || "PROPERTY"}
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col group border-2 border-dashed border-[#1B2A41]/20 rounded-[24px] items-center justify-center text-[#5E6470]">
                          <p>Add another property to compare</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-[#FAF7F2] rounded-2xl overflow-hidden shadow-sm">
                      <table className="w-full text-left text-[14px] border-collapse">
                        <thead>
                          <tr className="bg-[#1B2A41] text-white text-[12px] uppercase tracking-widest">
                            <th className="py-5 px-6 font-semibold w-[20%]">FEATURE</th>
                            <th className="py-5 px-6 font-semibold w-[40%] uppercase">{items[0]?.title || "Property 1"}</th>
                            <th className="py-5 px-6 font-semibold w-[40%] uppercase">{items.length > 1 ? items[1].title : "Property 2"}</th>
                          </tr>
                        </thead>
                        <tbody className="text-[#1B2A41] font-medium">
                          <tr className="border-b border-[#EBEBEB] bg-[#FDFBF7] hover:bg-white transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Location</td>
                            <td className="py-5 px-6">{items[0]?.location || "-"}</td>
                            <td className="py-5 px-6">{items[1]?.location || "-"}</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#F5EFE6] hover:bg-[#FDFBF7] transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Type</td>
                            <td className="py-5 px-6">{items[0]?.category?.includes("Villa") ? "Villa" : (items[0]?.category || "Villa")}</td>
                            <td className="py-5 px-6">{items[1]?.category?.includes("Loft") ? "Loft" : "Chalet"}</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#FDFBF7] hover:bg-white transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Rating</td>
                            <td className="py-5 px-6 flex items-center gap-1.5 text-[#C5A572]">
                              {items[0] && <Star className="w-4 h-4 fill-[#C5A572]" />} {items[0]?.rating?.toFixed(1) || "-"}
                            </td>
                            <td className="py-5 px-6 flex items-center gap-1.5">
                              {items[1] && <Star className="w-4 h-4 fill-current" />} {items[1]?.rating?.toFixed(1) || "-"}
                            </td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#F5EFE6] hover:bg-[#FDFBF7] transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Bedrooms</td>
                            <td className="py-5 px-6 text-[#C5A572]">{items[0]?.beds ? `${items[0].beds} bdr · ${items[0].beds + 2} beds` : "-"}</td>
                            <td className="py-5 px-6">{items[1]?.beds ? `${items[1].beds} bdr · ${items[1].beds + 2} beds` : "-"}</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#FDFBF7] hover:bg-white transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Bathrooms</td>
                            <td className="py-5 px-6">{items[0]?.baths || "-"}</td>
                            <td className="py-5 px-6">{items[1]?.baths || "-"}</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#F5EFE6] hover:bg-[#FDFBF7] transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">View</td>
                            <td className="py-5 px-6 text-[#C5A572]">Sea view</td>
                            <td className="py-5 px-6">Dune view</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#FDFBF7] hover:bg-white transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Beach</td>
                            <td className="py-5 px-6 font-bold text-[#1B2A41]">Marina Beach</td>
                            <td className="py-5 px-6">Lagoon Beach</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#F5EFE6] hover:bg-[#FDFBF7] transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Beach access</td>
                            <td className="py-5 px-6 text-green-600">Free</td>
                            <td className="py-5 px-6">EGP 150 / day</td>
                          </tr>
                          <tr className="border-b border-[#EBEBEB] bg-[#FDFBF7] hover:bg-white transition-colors">
                            <td className="py-5 px-6 text-[#5E6470]">Pool</td>
                            <td className="py-5 px-6 text-green-600">{items[0]?.pool ? "✓" : "×"}</td>
                            <td className="py-5 px-6 text-gray-400">{items[1]?.pool ? "✓" : "×"}</td>
                          </tr>
                          <tr className="bg-[#F5EFE6] hover:bg-[#FDFBF7] transition-colors">
                            <td className="py-5 px-6 text-[#5E6470] rounded-bl-2xl">To beach</td>
                            <td className="py-5 px-6 text-[#C5A572]">3 min</td>
                            <td className="py-5 px-6 rounded-br-2xl">7 min</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            ) : chatOpen ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
                
                <div className="bg-white rounded-[24px] overflow-hidden shadow-sm hover:shadow-md border border-[#1B2A41]/5 flex flex-col group">
                  <div className="relative h-[190px] overflow-hidden shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80"
                      alt="Azure Beach Villa"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/5 pointer-events-none" />
                    
                    <span className="absolute bottom-3 left-3 bg-[#3B82F6] text-white text-[9px] font-bold px-2.5 py-1 rounded tracking-wider uppercase">
                      SELECTED
                    </span>

                    <div className="absolute bottom-3 right-3 bg-[#C5A572] text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Star className="w-3 h-3 fill-white text-white" />
                      <span>4.8 (456)</span>
                    </div>

                    <button className="absolute top-3 right-3 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md cursor-pointer">
                      <Heart className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-bold text-[#1B2A41] text-[15px] leading-tight mb-1">
                      Azure Beach Villa
                    </h3>
                    
                    <div className="flex items-center justify-between text-[#5E6470] text-[11.5px] mb-3 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
                        <span className="truncate">North Coast, Egypt</span>
                      </div>
                      <div className="text-[#1B2A41] font-extrabold text-[15px] leading-tight">
                        EGP 15,300 <span className="text-[10px] text-[#5E6470] font-medium">/ night</span>
                      </div>
                    </div>

                    <div className="bg-[#FAF7F2] rounded-xl p-3.5 text-[11.5px] text-[#5E6470] space-y-2 border border-gray-100 flex-1">
                      <p className="flex items-center gap-2">
                        <span className="text-[#C5A572] font-extrabold text-sm">•</span>
                        Private Infinity Pool
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="text-[#C5A572] font-extrabold text-sm">•</span>
                        Sleeps up to 6
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="text-[#C5A572] font-extrabold text-sm">•</span>
                        ~EGP 1,700 vs Lagoon
                      </p>
                    </div>

                    <button className="w-full border border-[#1B2A41] text-[#1B2A41] hover:bg-gray-50 text-[11px] font-bold py-3.5 rounded-xl uppercase tracking-wider transition-colors mt-4 shadow-sm cursor-pointer">
                      View Details
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-[24px] overflow-hidden shadow-sm hover:shadow-md border border-[#1B2A41]/5 flex flex-col group">
                  <div className="relative h-[190px] overflow-hidden shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80"
                      alt="Lagoon Retreat"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/5 pointer-events-none" />

                    <div className="absolute bottom-3 right-3 bg-[#C5A572] text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Star className="w-3 h-3 fill-white text-white" />
                      <span>4.9 (826)</span>
                    </div>

                    <button className="absolute top-3 right-3 w-8.5 h-8.5 bg-white rounded-full flex items-center justify-center shadow-md cursor-pointer">
                      <Heart className="w-4 h-4 fill-[#C5A572] text-[#C5A572]" />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-bold text-[#1B2A41] text-[15px] leading-tight mb-1">
                      Lagoon Retreat
                    </h3>
                    
                    <div className="flex items-center justify-between text-[#5E6470] text-[11.5px] mb-3 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#C5A572] shrink-0" />
                        <span className="truncate">North Coast, Egypt</span>
                      </div>
                      <div className="text-[#1B2A41] font-extrabold text-[15px] leading-tight">
                        EGP 17,000 <span className="text-[10px] text-[#5E6470] font-medium">/ night</span>
                      </div>
                    </div>

                    <div className="bg-[#FAF7F2] rounded-xl p-3.5 text-[11.5px] text-[#5E6470] space-y-2 border border-gray-100 flex-1">
                      <p className="flex items-center gap-2">
                        <span className="text-[#C5A572] font-extrabold text-sm">•</span>
                        3 Minute Walk to Beach
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="text-[#C5A572] font-extrabold text-sm">•</span>
                        Sleeps 8 (Large Groups)
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="text-[#C5A572] font-extrabold text-sm">•</span>
                        Crystal Lagoon Access
                      </p>
                    </div>

                    <button className="w-full bg-[#C5A572] hover:bg-[#b59562] text-[#1B2A41] text-[11px] font-extrabold py-3.5 rounded-xl uppercase tracking-wider transition-colors mt-4 shadow-sm cursor-pointer">
                      View Details
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <>
                <div className="mb-8">
                  <div className="flex items-center overflow-x-auto scrollbar-none gap-8 border-b border-[#1B2A41]/10 pb-0.5">
                    {categories.map((cat) => {
                      const count = getCategoryCount(cat);
                      const isActive = activeCategory === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`pb-4 text-[14px] font-semibold transition-all relative shrink-0 cursor-pointer ${
                            isActive
                              ? "text-[#1B2A41]"
                              : "text-[#5E6470] hover:text-[#1B2A41]"
                          }`}
                        >
                          {cat} <span className="opacity-70 text-xs font-normal">({count})</span>
                          {isActive && (
                            <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C5A572] rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredItems.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-[#1B2A41]/5 flex items-center justify-center mb-4">
                      <Heart className="w-8 h-8 text-[#C5A572] stroke-1" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1B2A41] mb-1">No saved items</h3>
                    <p className="text-sm text-[#5E6470] max-w-sm mb-6">
                      Explore Mediterranean villas, lofts and retreats to add them to your curated wishlist.
                    </p>
                    <button
                      onClick={() => router.push("/renter/dashboard")}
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
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            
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
                              onClick={() => handleRemove(item.id)}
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

                            <button className="w-full bg-[#1B2A41] text-white hover:bg-[#243652] text-[11px] font-bold py-3.5 rounded-xl uppercase tracking-wider transition-colors mb-4 shadow-sm cursor-pointer">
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
                                <div className="w-6.5 h-6.5 rounded-full overflow-hidden bg-gray-200 shrink-0 border border-gray-100">
                                  <img
                                    src={getCommenterAvatar(commentData.name)}
                                    alt={commentData.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="text-[11px] text-[#5E6470] leading-snug">
                                  <span className="font-bold text-[#1B2A41]">
                                    {commentData.name}
                                  </span>
                                  : &quot;{commentData.text}&quot;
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

          </div>
        </div>

        {/* ─────────────── COLLABORATIVE CHAT PANEL (RIGHT SIDEBAR) ─────────────── */}
          <div 
            className={`w-[400px] bg-white h-full border-l border-gray-100 flex flex-col shrink-0 transition-all duration-300 overflow-hidden ${
              (chatOpen || compareOpen) ? "mr-0 opacity-100" : "-mr-[400px] opacity-0 pointer-events-none"
            }`}
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { setChatOpen(false); setCompareOpen(false); }}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 text-[#C5A572]" />
                </button>
                <div className="space-y-0.5">
                  <h3 className="text-[14px] font-extrabold text-[#1B2A41] leading-none">
                    Beach Trip 2026
                  </h3>
                  <p className="text-[11px] text-[#5E6470] font-medium">
                    You, Omar, Nour, Sara
                  </p>
                </div>
              </div>

              <div className="flex -space-x-2 overflow-hidden shrink-0">
                <img 
                  className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&q=80" 
                  alt="Omar" 
                />
                <img 
                  className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80" 
                  alt="Nour" 
                />
                <img 
                  className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&q=80" 
                  alt="Sara" 
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              <div className="flex items-center justify-between gap-2 py-2 shrink-0">
                <div className="flex-1 bg-white border border-[#EBEBEB] rounded-xl p-2 flex items-center gap-2 shadow-sm">
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1613977257363-707ba9348227?w=100&q=80"
                      alt="Azure"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[#1B2A41] truncate leading-none mb-0.5">Azure</div>
                    <div className="text-[10px] text-[#5E6470] font-semibold">
                      <span className="text-[#C5A572] mr-0.5">★</span>4.8 - 4,500
                    </div>
                  </div>
                </div>

                <span className="text-gray-400 font-medium text-[10px] uppercase px-1 shrink-0">vs</span>

                <div className="flex-1 bg-white border border-[#EBEBEB] rounded-xl p-2 flex items-center gap-2 shadow-sm">
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=100&q=80"
                      alt="Lagoon"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[#1B2A41] truncate leading-none mb-0.5">Lagoon</div>
                    <div className="text-[10px] text-[#5E6470] font-semibold">
                      <span className="text-[#C5A572] mr-0.5">★</span>4.9 - 6,200
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className="flex items-start gap-2.5">
                    <div className={`w-7.5 h-7.5 rounded-full ${msg.color} text-white flex items-center justify-center font-bold text-[10.5px] shrink-0 shadow-sm uppercase`}>
                      {msg.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#1B2A41] text-[11px] mb-1 pl-0.5 leading-none">
                        {msg.sender}
                      </p>
                      <div className="bg-[#FAF7F2] rounded-2xl rounded-tl-none p-3.5 text-[12px] text-[#5E6470] leading-relaxed max-w-[270px]">
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <div className="flex items-center gap-1.5 text-[#1B2A41] font-extrabold text-[11px] mb-2 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A572]" />
                  Sahely AI
                </div>
                
                <div className="bg-[#FAF7F2] border border-[#C5A572]/20 rounded-2xl p-4 text-[11.5px] text-[#5E6470] space-y-2.5">
                  <span className="inline-block bg-[#C5A572]/15 text-[#1B2A41] text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider">
                    Quick Compare
                  </span>
                  
                  <div className="space-y-1.5 leading-relaxed text-[#5E6470]">
                    <p>
                      <span className="font-bold text-[#1B2A41]">Lagoon:</span> +0.1 ★, sleeps 8, 3 min to beach.
                    </p>
                    <p>
                      <span className="font-bold text-[#1B2A41]">Azure:</span> private pool, -EGP 1,700/night.
                    </p>
                    <p className="font-bold text-[#1B2A41] pt-1">
                      For a beach-first group, <span className="text-[#C5A572]">Lagoon wins.</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[10px] font-bold text-gray-400 mb-2.5 uppercase tracking-wider">
                  Add from collection
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-100 cursor-pointer hover:opacity-80 transition-opacity shrink-0">
                    <img src="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=80&q=80" alt="Villa 3" className="w-full h-full object-cover" />
                  </div>
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-100 cursor-pointer hover:opacity-80 transition-opacity shrink-0">
                    <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=80&q=80" alt="Villa 4" className="w-full h-full object-cover" />
                  </div>
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-100 cursor-pointer hover:opacity-80 transition-opacity shrink-0">
                    <img src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=80&q=80" alt="Villa 5" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>

            </div>

            <div className="p-3 border-t border-gray-100 bg-white">
              <form onSubmit={handleSendMessage} className="border border-gray-200 bg-white rounded-full flex items-center pl-4 pr-1.5 py-1">
                <input
                  type="text"
                  placeholder="Message or ask AI to compare..."
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-xs text-gray-700 placeholder-gray-400 py-2.5"
                />
                <button 
                  type="submit"
                  className="w-8 h-8 rounded-full bg-[#1B2A41] hover:bg-[#243652] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                </button>
              </form>
            </div>

          </div>

      </main>
    </div>
  );
}
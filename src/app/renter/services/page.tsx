"use client";
<style>{`
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@600&display=swap');
  .premium-dashboard {
    font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
`}</style>
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Sparkles,
  Zap,
  Wrench,
  Blinds,
  Flame,
  ShieldCheck,
  Snowflake,
  Umbrella,
  Star,
  UtensilsCrossed,
  Car,
  Gift,
  Ship,
  Coffee,
  Tag,
} from "lucide-react";
import Navbar from "@/src/components/shared/Navbar";

type BadgeType = "gold" | "dark" | "red";
type TopRightBadgeType = "white-green" | "white-gold";

interface ServiceCard {
  id: number;
  image: string;
  badges: { text: string; type: BadgeType }[];
  topRightBadge: { text: string; type: TopRightBadgeType } | null;
  title: string;
  titleIcon: React.ReactNode;
  price?: string;
  oldPrice?: string;
  description?: string;
  providerSubText?: string;
  rating: number;
  reviews: number;
  bottomLabel: string;
  bottomValue: string;
  buttonText: string;
}

const maintenanceCategories = [
  { icon: Sparkles, label: "Cleaning" },
  { icon: Zap, label: "Electrical" },
  { icon: Wrench, label: "Plumbing" },
  { icon: Blinds, label: "Roller\nShutter" },
  { icon: Flame, label: "Gas &\nStove" },
  { icon: ShieldCheck, label: "Security\nCheck" },
  { icon: Snowflake, label: "AC &\nCooling" },
  { icon: Umbrella, label: "Beach\nAccess" },
];

const serviceTabs = [
  "ALL SERVICES",
  "CATERING",
  "PRIVATE TRANSPORT",
  "HOUSEKEEPING",
  "GIFTS & FLORAL",
  "ADVENTURES",
];

const serviceCards: ServiceCard[] = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=600",
    badges: [
      { text: "POPULAR CHOICE", type: "dark" },
      { text: "MAWSEM 15% OFF", type: "gold" },
    ],
    topRightBadge: { text: "AVAILABLE NOW", type: "white-green" },
    title: "Elite Private Chef Experience",
    titleIcon: <UtensilsCrossed className="w-4 h-4 text-[#C5A572]" />,
    price: "From EGP 2,375",
    oldPrice: "EGP 3,500",
    description: "Professional culinary team for intimate dinners and events.",
    rating: 4.9,
    reviews: 124,
    bottomLabel: "PROVIDER",
    bottomValue: "Gourmet Egypt Elite",
    buttonText: "REQUEST",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=600",
    badges: [],
    topRightBadge: { text: "AVAILABLE NOW", type: "white-green" },
    title: "Airport VIP Chauffeur",
    titleIcon: <Car className="w-4 h-4 text-[#C5A572]" />,
    price: "From EGP 2,200",
    description:
      "Premium door-to-door transport in luxury SUVs with professional drivers.",
    rating: 5.0,
    reviews: 42,
    bottomLabel: "PROVIDER",
    bottomValue: "North Coast Transports",
    buttonText: "REQUEST",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=600",
    badges: [],
    topRightBadge: { text: "SEASONAL", type: "white-gold" },
    title: "On-Demand Deep Clean",
    titleIcon: <Sparkles className="w-4 h-4 text-[#C5A572]" />,
    price: "From EGP 1,200",
    description:
      "Comprehensive sanitization and detailing for your luxury retreat.",
    rating: 4.8,
    reviews: 89,
    bottomLabel: "PROVIDER",
    bottomValue: "Pristine Palms",
    buttonText: "REQUEST",
  },
  {
    id: 4,
    image:
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=600",
    badges: [],
    topRightBadge: null,
    title: "Signature Welcome Set",
    titleIcon: <Gift className="w-4 h-4 text-[#C5A572]" />,
    providerSubText: "Provider: Sahely Curated",
    rating: 5.0,
    reviews: 15,
    bottomLabel: "FIXED PRICE",
    bottomValue: "EGP 4,800",
    buttonText: "Add to Stay",
  },
  {
    id: 5,
    image:
      "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&q=80&w=600",
    badges: [],
    topRightBadge: null,
    title: "Private Sunset Cruise",
    titleIcon: <Ship className="w-4 h-4 text-[#C5A572]" />,
    providerSubText: "Provider: Marina Yachts North",
    rating: 4.7,
    reviews: 56,
    bottomLabel: "4-HOUR RENTAL",
    bottomValue: "EGP 15,000",
    buttonText: "Book Service",
  },
  {
    id: 6,
    image:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&q=80&w=600",
    badges: [{ text: "FILLING FAST", type: "red" }],
    topRightBadge: null,
    title: "Artisan Breakfast Delivery",
    titleIcon: <Coffee className="w-4 h-4 text-[#C5A572]" />,
    providerSubText: "Provider: The Morning Bakery",
    rating: 4.8,
    reviews: 210,
    bottomLabel: "PER PERSON",
    bottomValue: "EGP 650",
    buttonText: "Add to Stay",
  },
];

function badgeClass(type: BadgeType) {
  if (type === "gold") return "bg-[#C5A572] text-white";
  if (type === "dark") return "bg-[#1B2A41] text-[#C5A572]";
  return "bg-[#DC2626] text-white";
}

function topRightBadgeClass(type: TopRightBadgeType) {
  if (type === "white-green") return "bg-white text-[#059669]";
  return "bg-white text-[#C5A572]";
}

export default function ServicesPage() {
  const router = useRouter();
  const [showBanner, setShowBanner] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL SERVICES");
  const [viewerImage, setViewerImage] = useState<{ src: string; alt: string } | null>(null);

  return (
    <div className="relative min-h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@400;500;600;700&display=swap');

        @keyframes comingSoonShimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        @keyframes comingSoonFadeIn {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes comingSoonPulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }

        @keyframes comingSoonLineSweep {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }

        .coming-soon-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.55);
          backdrop-filter: blur(18px) saturate(1.2);
          -webkit-backdrop-filter: blur(18px) saturate(1.2);
        }

        .coming-soon-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          animation: comingSoonFadeIn 1s ease-out both;
        }

        .coming-soon-text {
          font-family: 'Playfair Display', serif;
          font-weight: 700;
          font-size: clamp(2.5rem, 8vw, 5.5rem);
          letter-spacing: 0.2em;
          color: #D4AF37;
          text-align: center;
          line-height: 1.15;
          text-shadow: 0 2px 12px rgba(212, 175, 55, 0.18);
          background: linear-gradient(
            90deg,
            #D4AF37 0%,
            #f5e6a3 40%,
            #D4AF37 60%,
            #b8962e 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: comingSoonShimmer 4s ease-in-out infinite;
        }

        .coming-soon-line {
          width: 120px;
          height: 2px;
          background: linear-gradient(90deg, transparent, #D4AF37, transparent);
          border-radius: 2px;
          animation: comingSoonLineSweep 1.2s ease-out 0.5s both;
          transform-origin: center;
        }

        .coming-soon-subtitle {
          font-family: 'Outfit', sans-serif;
          font-weight: 400;
          font-size: clamp(0.8rem, 2vw, 1.05rem);
          color: rgba(27, 42, 65, 0.55);
          letter-spacing: 0.35em;
          text-transform: uppercase;
          text-align: center;
          animation: comingSoonFadeIn 1s ease-out 0.3s both;
        }

        .coming-soon-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #D4AF37;
          animation: comingSoonPulse 2s ease-in-out infinite;
        }

        .coming-soon-dot:nth-child(2) {
          animation-delay: 0.4s;
        }

        .coming-soon-dot:nth-child(3) {
          animation-delay: 0.8s;
        }

        .coming-soon-dots {
          display: flex;
          gap: 8px;
          animation: comingSoonFadeIn 1s ease-out 0.6s both;
        }

        .coming-soon-border-glow {
          position: absolute;
          inset: 24px;
          border: 1px solid rgba(212, 175, 55, 0.12);
          border-radius: 24px;
          pointer-events: none;
        }
      `}</style>

      {/* === COMING SOON OVERLAY === */}
      <div className="coming-soon-overlay" aria-label="Coming Soon">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md p-2 hover:bg-[#1B2A41]/5 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 text-[#1B2A41]" />
        </button>
        <div className="coming-soon-border-glow" />
        <div className="coming-soon-content">
          <div className="coming-soon-subtitle">We&rsquo;re preparing something special</div>
          <div className="coming-soon-line" />
          <h1 className="coming-soon-text">COMING SOON</h1>
          <div className="coming-soon-line" />
          <div className="coming-soon-dots">
            <span className="coming-soon-dot" />
            <span className="coming-soon-dot" />
            <span className="coming-soon-dot" />
          </div>
        </div>
      </div>

      {/* === BLURRED BACKGROUND PAGE CONTENT === */}
      <main className="min-h-screen flex flex-col premium-dashboard bg-[rgb(245,240,232)]" style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none' }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
          .premium-dashboard {
            font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
        `}</style>

        <Navbar bgColor="bg-[#FAF9F6]" />

        <div className="flex-1 px-8 lg:px-10 pt-2 pb-16">
          {/* Promotional Banner */}
          {showBanner && (
           <div className="bg-[rgb(236,227,210)] rounded-2xl px-6 py-3.5 mb-8 flex items-center justify-between ">
              <div className="flex-1 flex items-center justify-start gap-2.5">
                <Tag className="w-[18px] h-[18px] text-[#C5A572] shrink-0" />
                <span className="text-[#1B2A41] font-semibold text-[13px] tracking-wide">
                  MAWSEM members save 15% on all services —{" "}
                  <button className="underline decoration-2 underline-offset-4 hover:text-[#C5A572] transition-colors font-bold">
                    Sign up free.
                  </button>
                </span>
              </div>
              <button
                onClick={() => setShowBanner(false)}
                className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-[#1B2A41]/50 hover:text-[#1B2A41] hover:bg-[#1B2A41]/5 transition-colors"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Home & Maintenance */}
          <section className="mb-12">
            <div className="flex justify-between items-start mb-8 gap-6">
              <div className="max-w-xl">
                <h1 className="text-[#1B2A41] text-[28px] font-semibold mb-2 tracking-tight">
                  Home & Maintenance
                </h1>
                <p className="text-[#5E6470] text-[15px] leading-relaxed">
                  Reliable support for a worry-free stay. Our certified
                  professionals are on call 24/7.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 mt-1">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                <span className="text-xs font-semibold text-[#5E6470] tracking-wide whitespace-nowrap">
                  Rapid Response Active
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
              {maintenanceCategories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <div key={cat.label} className="flex flex-col items-center gap-3">
                    <button className="w-[72px] h-[72px] bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.04)] border border-gray-100 flex items-center justify-center hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] transition-all">
                      <Icon className="w-5 h-5 text-[#1B2A41]" strokeWidth={1.75} />
                    </button>
                    <span className="text-[11px] text-center font-medium text-[#5E6470] whitespace-pre-line leading-tight">
                      {cat.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Concierge & Lifestyle Services */}
          <section>
            <div className="mb-6">
             <p className="text-[#C5A572] text-2xl mb-1 tracking-wide" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600 }}>
  Our Collection
</p>
              <h2 className="text-[#1B2A41] text-[28px] font-semibold mb-2 tracking-tight">
                Concierge & Lifestyle Services
              </h2>
              <p className="text-[#5E6470] text-[15px] leading-relaxed max-w-2xl">
                Curated experiences and essential supports designed to elevate
                your retreat on the North Coast. Order ahead to have everything
                ready for your arrival.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {serviceTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2.5 rounded-full text-[11px] font-bold tracking-wider uppercase transition-colors whitespace-nowrap ${
                    activeTab === tab
                    ? "bg-[#1B2A41] text-[#C5A572] border border-[#C5A572]"
                      : "bg-white text-[#5E6470] border border-gray-200 hover:bg-gray-50 hover:text-[#1B2A41]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Service Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {serviceCards.map((card) => (
                <article
                  key={card.id}
                  className="bg-white rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-[#1B2A41]/5 flex flex-col transition-all duration-300"
                >
                  {/* Image */}
                  <div className="relative h-[220px] w-full overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setViewerImage({ src: card.image, alt: card.title })
                      }
                      className="absolute inset-0 z-[1] cursor-zoom-in"
                      aria-label={`View ${card.title} image`}
                    />
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 top-0 p-4 flex justify-between items-start pointer-events-none">
                      <div className="flex flex-col gap-2">
                        {card.badges.map((badge) => (
                          <span
                            key={badge.text}
                            className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md shadow-sm ${badgeClass(badge.type)}`}
                          >
                            {badge.text}
                          </span>
                        ))}
                      </div>
                      {card.topRightBadge && (
                        <span
                          className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md shadow-sm ${topRightBadgeClass(card.topRightBadge.type)}`}
                        >
                          {card.topRightBadge.text}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <h3 className="text-[17px] font-bold text-[#1B2A41] leading-snug">
                        {card.title}
                      </h3>
                      <span className="shrink-0 mt-0.5">{card.titleIcon}</span>
                    </div>

                    {card.description ? (
                      <>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[14px] font-extrabold text-[#C5A572]">
                            {card.price}
                          </span>
                          {card.oldPrice && (
                            <span className="text-[11px] text-gray-400 line-through font-normal">
                              {card.oldPrice}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5E6470] mb-3.5 leading-relaxed flex-1">
                          {card.description}
                        </p>
                        <div className="flex items-center gap-1.5 mb-5">
                          <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                          <span className="text-[13px] font-bold text-[#1B2A41]">
                            {card.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-gray-400">
                            ({card.reviews} reviews)
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-xs text-[#5E6470] mb-2">
                          {card.providerSubText}
                        </p>
                        <div className="flex items-center gap-1.5 mb-5 flex-1">
                          <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                          <span className="text-[13px] font-bold text-[#1B2A41]">
                            {card.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-gray-400">
                            ({card.reviews} reviews)
                          </span>
                        </div>
                      </>
                    )}

                    <div className="mt-auto border-t border-gray-100 pt-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                          {card.bottomLabel}
                        </p>
                        <p
                          className={`text-[13px] font-extrabold ${
                            card.bottomLabel === "PROVIDER"
                              ? "text-[#1B2A41]"
                              : "text-[#C5A572]"
                          }`}
                        >
                          {card.bottomValue}
                        </p>
                      </div>
                      <button className="px-5 py-2.5 bg-[#1B2A41] text-white text-[11px] font-bold rounded-full hover:bg-[#243652] transition-colors uppercase tracking-wider whitespace-nowrap">
                        {card.buttonText}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Bottom CTA Banner */}
          <div className="mt-12 bg-[#1B2A41] rounded-[24px] px-8 py-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
            <div className="absolute -bottom-16 -right-12 w-48 h-48 bg-white/[0.04] rounded-full pointer-events-none" />

            <div className="relative z-10 max-w-xl">
              <h3 className="text-[#C5A572] text-2xl font-bold mb-2">
                Need a Custom Arrangement?
              </h3>
              <p className="text-white/70 text-sm leading-relaxed">
                Our dedicated concierge team can organize bespoke experiences from
                private jet charters to exclusive beach events.
              </p>
            </div>
            <button className="relative z-10 bg-[#C5A572] text-[#1B2A41] px-7 py-3 rounded-full text-sm font-bold hover:bg-[#d6b785] transition-colors whitespace-nowrap shrink-0">
              CONTACT CONCIERGE
            </button>
          </div>
        </div>
      </main>

      {viewerImage && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setViewerImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Service image viewer"
        >
          <button
            type="button"
            aria-label="Close image viewer"
            onClick={() => setViewerImage(null)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
          <img
            src={viewerImage.src}
            alt={viewerImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}

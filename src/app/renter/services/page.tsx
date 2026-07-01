"use client";

import React, { useState } from 'react';
import Image from 'next/image';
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
  Sparkles as SparklesIcon,
  Gift,
  Ship,
  Coffee,
  Tag
} from 'lucide-react';
import Sidebar from "@/src/components/layout/sidebar/sidebar";
import Navbar from "@/src/components/shared/Navbar";

export default function ServicesPage() {
  const [showBanner, setShowBanner] = useState(true);

  const maintenanceCategories = [
    { icon: <Sparkles className="w-5 h-5 text-[#1B2A41]" />, label: 'Cleaning' },
    { icon: <Zap className="w-5 h-5 text-[#1B2A41]" />, label: 'Electrical' },
    { icon: <Wrench className="w-5 h-5 text-[#1B2A41]" />, label: 'Plumbing' },
    { icon: <Blinds className="w-5 h-5 text-[#1B2A41]" />, label: 'Roller\nShutter' },
    { icon: <Flame className="w-5 h-5 text-[#1B2A41]" />, label: 'Gas &\nStove' },
    { icon: <ShieldCheck className="w-5 h-5 text-[#1B2A41]" />, label: 'Security\nCheck' },
    { icon: <Snowflake className="w-5 h-5 text-[#1B2A41]" />, label: 'AC &\nCooling' },
    { icon: <Umbrella className="w-5 h-5 text-[#1B2A41]" />, label: 'Beach\nAccess' },
  ];

  const serviceTabs = [
    { label: 'ALL SERVICES', active: true },
    { label: 'CATERING', active: false },
    { label: 'PRIVATE TRANSPORT', active: false },
    { label: 'HOUSEKEEPING', active: false },
    { label: 'GIFTS & FLORAL', active: false },
    { label: 'ADVENTURES', active: false },
  ];

  const serviceCards = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1556910103-1c02745a872f?auto=format&fit=crop&q=80&w=400',
      badges: [
        { text: 'POPULAR CHOICE', type: 'dark' },
        { text: 'MAWSEM 15% OFF', type: 'gold' }
      ],
      topRightBadge: { text: 'AVAILABLE NOW', type: 'white-green' },
      title: 'Elite Private Chef Experience',
      titleIcon: <UtensilsCrossed className="w-4.5 h-4.5 text-[#C5A572]" />,
      price: 'From EGP 2,975',
      oldPrice: 'EGP 3,500',
      description: 'Professional culinary team for intimate dinners and events.',
      rating: 4.9,
      reviews: 124,
      bottomLabel: 'PROVIDER',
      bottomValue: 'Gourmet Egypt Elite',
      buttonText: 'REQUEST',
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=400',
      badges: [
        { text: '15% off at Wave Rider — earn 450 more H to unlock', type: 'light-blue' }
      ],
      topRightBadge: { text: 'AVAILABLE NOW', type: 'white-green' },
      title: 'Airport VIP Chauffeur',
      titleIcon: <Car className="w-4.5 h-4.5 text-[#C5A572]" />,
      price: 'From EGP 2,200',
      description: 'Premium door-to-door transport in luxury SUVs with professional drivers.',
      rating: 5.0,
      reviews: 42,
      bottomLabel: 'PROVIDER',
      bottomValue: 'North Coast Transports',
      buttonText: 'REQUEST',
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1522771731478-44eb1ab8d5a8?auto=format&fit=crop&q=80&w=400',
      badges: [],
      topRightBadge: { text: 'SEASONAL', type: 'white-gold' },
      title: 'On-Demand Deep Clean',
      titleIcon: <SparklesIcon className="w-4.5 h-4.5 text-[#C5A572]" />,
      price: 'From EGP 1,200',
      description: 'Comprehensive sanitization and detailing for your luxury retreat.',
      rating: 4.8,
      reviews: 89,
      bottomLabel: 'PROVIDER',
      bottomValue: 'Pristine Palms',
      buttonText: 'REQUEST',
    },
    {
      id: 4,
      image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=400',
      badges: [],
      topRightBadge: null,
      title: 'Signature Welcome Set',
      titleIcon: <Gift className="w-4.5 h-4.5 text-[#C5A572]" />,
      providerSubText: 'Provider: Sahely Curated',
      rating: 5.0,
      reviews: 15,
      bottomLabel: 'FIXED PRICE',
      bottomValue: 'EGP 4,800',
      buttonText: 'Add to Stay',
    },
    {
      id: 5,
      image: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&q=80&w=400',
      badges: [],
      topRightBadge: null,
      title: 'Private Sunset Cruise',
      titleIcon: <Ship className="w-4.5 h-4.5 text-[#C5A572]" />,
      providerSubText: 'Provider: Marina Yachts North',
      rating: 4.7,
      reviews: 56,
      bottomLabel: '4-HOUR RENTAL',
      bottomValue: 'EGP 15,000',
      buttonText: 'Book Service',
    },
    {
      id: 6,
      image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&q=80&w=400',
      badges: [
        { text: 'FILLING FAST', type: 'red' }
      ],
      topRightBadge: null,
      title: 'Artisan Breakfast Delivery',
      titleIcon: <Coffee className="w-4.5 h-4.5 text-[#C5A572]" />,
      providerSubText: 'Provider: The Morning Bakery',
      rating: 4.8,
      reviews: 210,
      bottomLabel: 'PER PERSON',
      bottomValue: 'EGP 650',
      buttonText: 'Add to Stay',
    }
  ];

  return (
    <div className="flex h-screen bg-[#FAF9F6] overflow-hidden font-sans premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .premium-dashboard {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
      `}</style>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar bgColor="bg-[#FAF9F6]" />
        
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full pb-24">
          {/* Top Promotional Banner */}
      {showBanner && (
        <div className="bg-[#FAF4E8] border border-[#E5D5B5] rounded-[16px] px-6 py-4 mb-8 flex justify-center items-center text-sm shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-2.5 z-10 w-full justify-center">
            <Tag className="w-[18px] h-[18px] text-[#C5A572] shrink-0" />
            <span className="text-[#1B2A41] font-semibold text-[13px] tracking-wide">
              MAWSEM members save 15% on all services —{' '}
              <button className="underline decoration-2 underline-offset-4 hover:text-[#C5A572] transition-colors font-bold">
                Sign up free.
              </button>
            </span>
          </div>
        </div>
      )}

      {/* Home & Maintenance Section */}
      <div className="mb-12 relative">
        <div className="flex justify-between items-start mb-6">
          <div className="max-w-xl">
            <h1 className="text-[#1B2A41] text-[28px] font-semibold mb-2 tracking-tight">Home & Maintenance</h1>
            <p className="text-gray-500 text-[15px] leading-relaxed">
              Reliable support for a worry-free stay. Our certified professionals are on call 24/7.
            </p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            <span className="text-xs font-semibold text-gray-500 tracking-wide">Rapid Response<br/>Active</span>
          </div>
        </div>

        <div className="grid grid-cols-8 gap-4 mt-8">
          {maintenanceCategories.map((cat, idx) => (
            <div key={idx} className="flex flex-col items-center gap-3">
              <button className="w-16 h-16 bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.03)] border border-gray-100 flex items-center justify-center hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] transition-all">
                {cat.icon}
              </button>
              <span className="text-xs text-center font-medium text-gray-600 whitespace-pre-line leading-tight">
                {cat.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Concierge & Lifestyle Services Section */}
      <div>
        <div className="mb-6">
          <p className="text-[#C5A572] text-sm font-semibold mb-1">Our Collection</p>
          <h2 className="text-[#1B2A41] text-[28px] font-semibold mb-2 tracking-tight">Concierge & Lifestyle Services</h2>
          <p className="text-gray-500 text-[15px] leading-relaxed max-w-2xl">
            Curated experiences and essential supports designed to elevate your retreat on the North Coast. Order ahead to have everything ready for your arrival.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {serviceTabs.map((tab, idx) => (
            <button
              key={idx}
              className={`px-6 py-2.5 rounded-full text-[11px] font-bold tracking-wider uppercase transition-colors whitespace-nowrap ${
                tab.active 
                  ? 'bg-[#1B2A41] text-[#C5A572] border border-[#1B2A41]' 
                  : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:text-[#1B2A41]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {serviceCards.map((card) => (
            <div key={card.id} className="bg-white rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-[#1B2A41]/5 flex flex-col transition-all duration-300">
              {/* Image Container */}
              <div className="relative h-56 w-full">
                <Image 
                  src={card.image} 
                  alt={card.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                  <div className="flex flex-col gap-2">
                    {card.badges.map((badge, idx) => (
                      <span 
                        key={idx}
                        className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md shadow-sm ${
                          badge.type === 'gold' ? 'bg-[#C5A572] text-white' :
                          badge.type === 'dark' ? 'bg-[#1B2A41] text-[#C5A572]' :
                          badge.type === 'light-blue' ? 'bg-[#F0F7FF] text-[#1B2A41] border border-[#E0F0FF]' :
                          badge.type === 'red' ? 'bg-[#DC2626] text-white' :
                          'bg-white text-gray-800'
                        }`}
                      >
                        {badge.text}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    {card.topRightBadge && (
                      <span 
                        className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md shadow-sm ${
                          card.topRightBadge.type === 'white-green' ? 'bg-white text-[#059669]' :
                          card.topRightBadge.type === 'white-gold' ? 'bg-white text-[#C5A572]' :
                          'bg-white text-gray-800'
                        }`}
                      >
                        {card.topRightBadge.text}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2.5">
                  <h3 className="text-[17px] font-bold text-[#1B2A41] leading-tight pr-2">{card.title}</h3>
                  <span className="flex-shrink-0 mt-0.5">{card.titleIcon}</span>
                </div>
                
                {/* For cards 1,2,3 layout (Description first) vs 4,5,6 layout (Provider Subtext first) */}
                {card.description ? (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[14px] font-extrabold text-[#C5A572]">{card.price}</span>
                      {card.oldPrice && (
                        <span className="text-[11px] text-gray-400 line-through font-normal">{card.oldPrice}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-3.5 leading-relaxed flex-1">
                      {card.description}
                    </p>
                    <div className="flex items-center gap-1.5 mb-5">
                      <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                      <span className="text-[13px] font-bold text-[#1B2A41]">{card.rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({card.reviews} reviews)</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-gray-500 mb-2">{card.providerSubText}</p>
                    <div className="flex items-center gap-1.5 mb-5 flex-1">
                      <Star className="w-3.5 h-3.5 fill-[#C5A572] text-[#C5A572]" />
                      <span className="text-[13px] font-bold text-[#1B2A41]">{card.rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({card.reviews} reviews)</span>
                    </div>
                  </>
                )}

                <div className="mt-auto border-t border-gray-100 pt-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                      {card.bottomLabel}
                    </p>
                    <p className={`text-[13px] font-extrabold ${card.bottomLabel === 'PROVIDER' ? 'text-[#1B2A41]' : 'text-[#C5A572]'}`}>
                      {card.bottomValue}
                    </p>
                  </div>
                  <button className="px-5 py-2.5 bg-[#1B2A41] text-white text-xs font-bold rounded-full hover:bg-[#243652] transition-colors uppercase tracking-wider">
                    {card.buttonText}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Banner */}
      <div className="mt-12 bg-[#1B2A41] rounded-[24px] p-8 flex justify-between items-center relative overflow-hidden">
        {/* Decorative background circle similar to sidebar */}
        <div className="absolute -bottom-16 -right-12 w-48 h-48 bg-white/[0.04] rounded-full pointer-events-none" />
        
        <div className="relative z-10 max-w-xl">
          <h3 className="text-[#C5A572] text-2xl font-bold mb-2 font-sans">Need a Custom Arrangement?</h3>
          <p className="text-white/70 text-sm leading-relaxed">
            Our dedicated concierge team can organize bespoke experiences from private jet charters to exclusive beach events.
          </p>
        </div>
        <button className="relative z-10 bg-[#C5A572] text-[#1B2A41] px-6 py-3 rounded-full text-sm font-bold hover:bg-[#d6b785] transition-colors whitespace-nowrap">
          CONTACT CONCIERGE
        </button>
      </div>

      </main>
      </div>
    </div>
  );
}

// Helper to check if badge should be on right
function badgeIsRightOnly(badge: { text: string, type: string, position?: string }) {
  if (badge.position === 'right') return true;
  if (badge.text === 'AVAILABLE NOW') return true;
  return false;
}

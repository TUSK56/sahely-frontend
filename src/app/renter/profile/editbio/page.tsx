"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";     
import Navbar from "@/src/components/shared/Navbar";
import { ChevronLeft, Camera } from "lucide-react";
import { FaInstagram, FaTiktok, FaFacebook } from "react-icons/fa";

const MAX_BIO_LENGTH = 150;

export default function EditBioPage() {
   const router = useRouter();
  const [bio, setBio] = useState(
    "Sun-chaser & North Coast regular. Always hunting the next great beachfront escape "
  );
  const [instagram, setInstagram] = useState("@toka363");
  const [tiktok, setTiktok] = useState("");
  const [facebook, setFacebook] = useState("");

  const avatar =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80";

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

       <div className="w-full px-8 pt-8 pb-16">

  {/* Back Button & Page Title */}
  <div className="flex items-center gap-2 mb-1">
    <button
  onClick={() => router.push("/renter/profile")}
  className="w-8.5 h-8.5 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors cursor-pointer"
>
  <ChevronLeft className="w-5 h-5 text-[#1B2A41]" />
</button>
    <h1 className="serif-title text-[28px] font-semibold text-[#1B2A41] leading-tight">Edit Bio</h1>
  </div>
  <p className="text-[13px] text-[#5E6470] ml-[42px] mb-10">
    Update your photo and how others see you
  </p>

  {/* Avatar - يفضل في النص لوحده */}
  <div className="flex flex-col items-center mb-10">
    <div className="relative shrink-0">
      <div className="w-24 h-24 rounded-full overflow-hidden border border-white shadow-sm">
        <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
      </div>
      <button className="absolute bottom-0 right-0 w-8.5 h-8.5 bg-[#C5A572] rounded-full flex items-center justify-center shadow-md border-2 border-white hover:bg-[#b59562] transition-colors cursor-pointer">
        <Camera className="w-3.5 h-3.5 text-white" />
      </button>
    </div>
    <p className="text-[12.5px] font-semibold text-[#C5A572] mt-3 cursor-pointer hover:text-[#b59562] transition-colors">
      Change photo
    </p>
  </div>

  {/* About You - عرض كامل */}
  <div className="mb-8">
    <p className="text-[13px] font-bold text-[#1B2A41] mb-2.5">About you</p>
    <div className="bg-white rounded-[20px] border border-[#C5A572]/40 focus-within:border-[#C5A572] transition-colors shadow-sm">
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
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#E3F3E6] text-[#2F8B4A]">
          Linked
        </span>
      </div>
      <input
        type="text"
        value={instagram}
        onChange={(e) => setInstagram(e.target.value)}
        className="w-full bg-white border border-[#C5A572]/40 focus:border-[#C5A572] rounded-xl px-4 py-3 text-[13px] text-[#1B2A41] outline-none transition-colors"
      />
    </div>

    {/* TikTok */}
    <div className="bg-white border border-[#1B2A41]/10 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <FaTiktok className="w-4 h-4 text-[#D5BE92]" />
          <span className="text-[13px] font-bold text-[#1B2A41]">TikTok</span>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#F4EBE1] text-[#C5A572]">
          Optional
        </span>
      </div>
      <input
        type="text"
        value={tiktok}
        onChange={(e) => setTiktok(e.target.value)}
        placeholder="Add your TikTok"
        className="w-full bg-gray-50 border border-[#1B2A41]/5 rounded-xl px-4 py-3 text-[13px] text-[#1B2A41] placeholder-gray-400 outline-none focus:border-[#C5A572] focus:bg-white transition-colors"
      />
    </div>

    {/* Facebook */}
    <div className="bg-white border border-[#1B2A41]/10 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <FaFacebook className="w-4 h-4 text-[#D5BE92]" />
          <span className="text-[13px] font-bold text-[#1B2A41]">Facebook</span>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider bg-[#F4EBE1] text-[#C5A572]">
          Optional
        </span>
      </div>
      <input
        type="text"
        value={facebook}
        onChange={(e) => setFacebook(e.target.value)}
        placeholder="Add your Facebook"
        className="w-full bg-gray-50 border border-[#1B2A41]/5 rounded-xl px-4 py-3 text-[13px] text-[#1B2A41] placeholder-gray-400 outline-none focus:border-[#C5A572] focus:bg-white transition-colors"
      />
    </div>
  </div>
</div>

  <div className="w-full flex justify-center">

  <button className="w-full max-w-[240px] bg-[#1B2A41] hover:bg-[#243652] text-white font-bold py-3.5 rounded-lg text-[12px] transition-colors cursor-pointer shadow-sm">
  Save Profile
</button>

</div>


        </div>
      </div>
    </div>
  );
}
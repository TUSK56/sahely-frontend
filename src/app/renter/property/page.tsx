import React from 'react'
import Sidebar from "@/src/components/layout/sidebar/sidebar";
import Navbar from '@/src/components/shared/Navbar';
export default function page() {
    const colors = {
  primary: "#1B2A41",
  accent: "#C5A572",
  surface: "#FFFFFF",
  text: "#1A1A1A",
  secondary: "#5E6470",
  bg: "#F5F0E8"
};
  return (
    <div className="min-h-screen flex" style={{ background: colors.bg }}>
        <Sidebar />
              <main className="ml-[260px] flex-1 flex flex-col bg-[#FAFAF8]">

      <Navbar/>
      </main>
    </div>
  )
}

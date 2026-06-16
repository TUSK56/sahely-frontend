"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import seaEntrance from "@/public/images/seaEntrance.png";
import LogoBranding from "@/public/logos/LogoBranding.png";
import biometric from "@/public/icons/biometric.png";
import checkIcon from "@/public/icons/checkIcon.png";
import container from "@/public/icons/container.png";
import { FaRegUser } from "react-icons/fa";
import { CiLock } from "react-icons/ci";
import { FaEyeSlash } from "react-icons/fa";
import { FaEye } from "react-icons/fa";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // API CALL
    console.log({ email, password });
  };

  return (
    <div className="relative min-h-screen w-full flex">
      {/* LEFT SIDE — Hero Image */}
      <div className="relative hidden lg:flex lg:w-1/2 xl:w-[50%] px-10  overflow-hidden">
        <Image
          src={seaEntrance}
          alt="Luxury North Coast"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

        <div className="relative z-10 flex flex-col gap-8 w-full">
          <div className="flex justify-center">
            <Image
              src={LogoBranding}
              alt="logo"
              width={350}
              height={90}
              className="object-contain"
            />
          </div>

          <div>
            <p className="text-[#c89f4a] text-xs tracking-[0.25em] uppercase mb-3">
              Established Excellence
            </p>
            <h1 className="text-white text-3xl xl:text-4xl font-bold leading-tight mb-4 max-w-lg">
              Joining the Elite North Coast Community
            </h1>
            <p className="text-white/70 text-sm leading-relaxed max-w-xs">
              Experience the ultimate retreat. Secure your access to the most
              exclusive properties in Marassi, Hacienda, and beyond.
            </p>
          </div>
          {/* Feature badges */}
          <div className="flex flex-col gap-2 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-[#c89f4a] flex items-center justify-center bg-[#c89f4a]/10">
                <Image src={biometric} width={17} />
              </div>
              <span className="text-white/80 text-sm">
                Biometric Identity Verification
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-[#c89f4a] flex items-center justify-center bg-[#c89f4a]/10">
                <Image src={container} width={15} />
              </div>
              <span className="text-white/80 text-sm">
                Bank-Grade Encryption
              </span>
            </div>
          </div>

          <div className="mx-auto ">
            <span className="text-xs text-white/70">
              © 2024 Sahely. Luxury Living on the North Coast.
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE — Login Form */}
      <div className="w-full lg:w-1/2 xl:w-[50%] flex items-center justify-center bg-white px-6 ">
        <div className="w-full max-w-[420px]">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-8">
            <button
              onClick={() => setActiveTab("login")}
              className={`flex-1 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "login"
                  ? "border-b-2 border-[#c89f4a]"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Login
            </button>
            <button
                          onClick={() => router.push("/signUp")}

              className={`flex-1 pb-3 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === "signUp"
                  ? " border-b-2 border-[#c89f4a]"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Signup
            </button>
          </div>

          {/* Heading */}
          <h2 className="text-[#1a1f2e] text-3xl font-bold mb-1.5">
            Welcome Back
          </h2>
          <p className="text-gray-400 text-sm mb-5">
            Access your private portal and saved properties.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email / Identity */}
            <div>
              <label className="text-[10px] tracking-widest text-gray-400 uppercase font-medium block mb-1">
                Identity / Email
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#44474C]">
                  <FaRegUser />
                </span>
                <input
                  type="text"
                  placeholder="Email or Username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#c89f4a]/30 focus:border-[#c89f4a] transition"
                />
              </div>
            </div>
            {/* Password */}
            <div>
              <label className="text-[10px] tracking-widest text-gray-400 uppercase font-medium block mb-1.5">
                Secure Access Code
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#44474c]">
                  <CiLock />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#c89f4a]/30 focus:border-[#c89f4a] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <FaEye size={18} />
                  ) : (
                    <FaEyeSlash size={18} />
                  )}
                </button>
              </div>

              {/* Forgot password */}
              <div className="text-right mt-2">
                <button
                  type="button"
                  className="text-xs text-[#c89f4a] hover:underline"
                  // forget password logic
                >
                  Forgot Access Code?
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={() => router.push("/ChooseRolePage")}
              type="submit"
              className="w-full bg-[#1a1f2e] hover:bg-[#252c3d] text-white py-3.5 !rounded-full text-sm  cursor-pointer
               font-medium flex items-center justify-center gap-2 
               transition-colors mt-2 shadow-xl"
            >
              <Image src={checkIcon} width={15} />
              Secure Entrance
            </button>
          </form>

          {/* Biometric Divider */}
          <div className="mt-8">
            <p className="text-center text-[10px] tracking-widest text-gray-500 uppercase mb-5">
              Secure Biometric Entry
            </p>
            <div className="flex gap-4">
              {/* Face ID */}
              <button
                type="button"
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm text-gray-500 hover:border-[#c89f4a]/50 hover:text-[#c89f4a] transition"
                // Face  ID loggic
              >
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                Face ID
              </button>

              {/* Touch ID */}
              <button
                type="button"
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm text-gray-500 hover:border-[#c89f4a]/50 hover:text-[#c89f4a] transition"
                // Touch ID loggic
              >
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.633-4.596a18.666 18.666 0 01-2.485 5.33"
                  />
                </svg>
                Touch ID
              </button>
            </div>
          </div>

          {/* Footer links */}
          <div className="flex justify-center gap-6 mt-10 text-gray-400 ">
            <button
              type="button"
              className="text-[10px] tracking-widest  uppercase hover:text-gray-500 transition"
            >
              Help Center
            </button>
            <button
              type="button"
              className="text-[10px] tracking-widest  uppercase hover:text-gray-500 transition"
            >
              Guest Access
            </button>
            <button
              type="button"
              className="text-[10px] tracking-widest  uppercase hover:text-gray-500 transition"
            >
              Properties
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

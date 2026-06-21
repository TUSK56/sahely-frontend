"use client";

import { useState } from "react";
import Image from "next/image";

import leftSection from "@/public/images/leftSection.png";
import { useRouter } from "next/navigation";
import { FaArrowLeftLong, FaSpinner } from "react-icons/fa6";
import { FaRegCompass } from "react-icons/fa";
import { FaBuilding } from "react-icons/fa6";
import { LuHandshake } from "react-icons/lu";
import { FaCheck } from "react-icons/fa6";
import seaEntrance from "@/public/images/seaEntrance.png";
import LogoBranding from "@/public/logos/LogoBranding.png";
import AuthNav from "@/src/components/ui/AuthNav";
import { chooseRole, RegistrationRole } from "@/src/lib/api/registration";
import { ApiError } from "@/src/lib/api/client";
import { saveRegistrationDraft } from "@/src/lib/registration-store";

type Role = "renter" | "owner" | "broker" | null;

const roles = [
  {
    id: "renter" as Role,
    title: "Renter (Explore & Stay)",
    description:
      "Search for the finest villas and chalets for an unforgettable holiday.",
    icon: <FaRegCompass />,
  },
  {
    id: "owner" as Role,
    title: "Owner (List & Manage)",
    description:
      "List your property and manage it with ease to reach premium guests.",
    icon: <FaBuilding />,
  },
  {
    id: "broker" as Role,
    title: "Broker (Partner & Earn)",
    description:
      "Be our partner in success and expand your business scope in the North Coast market.",
    icon: <LuHandshake />,
  },
];

export default function ChooseRolePage() {
  const [selectedRole, setSelectedRole] = useState<Role>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleContinue = async () => {
    if (!selectedRole || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
     const response = await chooseRole(selectedRole as RegistrationRole);
      saveRegistrationDraft({ role: selectedRole, ...response });
      router.push(`/signup/${selectedRole}`);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "An unexpected error occurred. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
  <div className="relative w-full flex flex-col lg:flex-row min-h-screen bg-white">

    {/* mobile navbar */}
    <AuthNav/>
  {/* LEFT SIDE — Hero Image */}
  <div className="relative hidden lg:flex lg:w-1/2 flex-col px-8 xl:px-16 py-4 overflow-hidden min-h-screen sticky top-0">
    <Image
      src={seaEntrance}
      alt="Luxury North Coast"
      fill
      priority
      quality={100}
      className="object-cover object-center"
    />

    {/* Overlay */}
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

    {/* Logo */}
    <div className="relative z-10 flex justify-center mb-auto">
      <Image
        src={LogoBranding}
        alt="Sahely"
        width={320}
        height={80}
        className="object-contain w-auto h-auto max-w-full"
      />
    </div>

    {/* Bottom text */}
    <div className="relative z-10 mt-auto max-w-xl mx-auto lg:mx-0 lg:pl-4 mb-12">
      <h2
        className="font-bold italic text-2xl xl:text-3xl leading-none text-[#C9A04A] mb-2"
        style={{ fontFamily: "Liberation Serif, serif" }}
      >
        Sahely
      </h2>
      <h2 className="text-white text-xl sm:text-2xl xl:text-3xl max-w-md font-bold leading-snug mb-4">
        Discover the splendor of the North Coast with a new concept of luxury.
      </h2>
      <p className="text-white/70 text-sm xl:text-base leading-relaxed max-w-sm ">
        Join our exclusive community and start your journey in the most prestigious destinations in Egypt.
      </p>
    </div>
  </div>

  {/* RIGHT SIDE */}
  <div className="w-full lg:w-1/2 flex items-center justify-center bg-white px-4 sm:px-8 py-4 lg:py-4 min-h-screen">
    <div className="w-full max-w-[510px] flex flex-col justify-center">
      
      {/* Top nav */}
      <div className="flex items-center justify-between mb-8 sm:mb-12">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-gray-700 transition cursor-pointer"
        >
          <FaArrowLeftLong />
          Back
        </button>

        {/* Step indicator */}
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-xs font-medium text-gray-400">Step 1 of 5</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-[2px] rounded-full transition-all duration-300 ${
                  s === 1 ? "w-5 bg-[#c89f4a]" : "w-5 bg-gray-200"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Heading */}
      <div className="text-center lg:text-left mb-8">
        <h2 className="text-[#1a1f2e] text-2xl sm:text-3xl font-bold mb-2">
          Choose Your Path
        </h2>
        <p className="text-gray-400 text-sm">
          Select your account type to begin your tailored experience.
        </p>
      </div>

      {/* Role cards */}
      <div className="flex flex-col gap-3.5 mb-8">
        {roles.map((role) => (
          <button
            key={role.id}
            onClick={() => setSelectedRole(role.id)}
            className={`w-full flex items-start gap-4 p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
              selectedRole === role.id
                ? "border-[#c89f4a] bg-[#c89f4a]/5 shadow-sm"
                : "border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 bg-white"
            }`}
          >
            {/* Icon box */}
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                selectedRole === role.id
                  ? "bg-[#c89f4a]/15 text-[#c89f4a]"
                  : "bg-gray-50 text-gray-400"
              }`}
            >
              {role.icon}
            </div>

            {/* Text */}
            <div className="flex-1 pr-2">
              <p
                className={`text-sm font-semibold mb-0.5 transition-colors ${
                  selectedRole === role.id ? "text-[#1a1f2e]" : "text-gray-800"
                }`}
              >
                {role.title}
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                {role.description}
              </p>
            </div>

            {/* Selected indicator */}
            {selectedRole === role.id && (
              <div className="shrink-0 w-6 h-6 rounded-full text-white bg-[#c89f4a] flex items-center 
              justify-center animate-scaleIn">
              <FaCheck  />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Error message */}
      {errorMessage && (
        <p className="text-center text-sm text-red-500 mb-4">{errorMessage}</p>
      )}

      {/* CTA */}
      <button
        onClick={handleContinue}
        disabled={!selectedRole || isSubmitting}
        className={`w-full py-4 rounded-2xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
          selectedRole && !isSubmitting
            ? "bg-[#c89f4a] hover:bg-[#b8903a] text-white shadow-lg shadow-[#c89f4a]/20 active:scale-[0.99]"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        {isSubmitting ? (
          <>
            <FaSpinner className="animate-spin" />
            Loading...
          </>
        ) : (
          "Continue to Next Step"
        )}
      </button>
      {/* Already have account */}
      <p className="text-center text-sm text-gray-400 mt-6">
        Already have an account?{" "}
        <button
          onClick={() => router.push("/login")}
          className="text-[#c89f4a] font-semibold hover:underline cursor-pointer"
        >
          Login
        </button>
      </p>
    </div>
  </div>
</div>
  );
}
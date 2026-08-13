"use client";
import Frame from "@/public/images/Frame.png";
import { FaCheck } from "react-icons/fa";
import Image from "next/image";
import LogoHeader from "@/src/components/ui/logoHeader";
import { useRouter } from "next/navigation";

type UserRole = "renter" | "owner" | "broker" | string;

function getDashboardPathForRole(role: UserRole | undefined): string {
  switch (role) {
    case "owner":
      return "/owner/dashboard";
    case "broker":
      return "/broker/dashboard";
    case "renter":
    default:
      return "/renter/dashboard";
  }
}

function getSearchPathForRole(role: UserRole | undefined): string {
  switch (role) {
    case "owner":
      return "/owner/stay/search";
    case "broker":
      return "/broker/search";
    case "renter":
    default:
      return "/renter/search";
  }
}

function getStoredUserRole(): UserRole | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return undefined;
    const user = JSON.parse(raw);
    return user?.role;
  } catch {
    return undefined;
  }
}

export default function Home() {
  const router = useRouter();

  const handleGoToDashboard = () => {
    const role = getStoredUserRole();
    router.push(getDashboardPathForRole(role));
  };

  const handleBrowseProperties = () => {
    const role = getStoredUserRole();
    router.push(getSearchPathForRole(role));
  };

  return (
    <div className="relative w-full h-screen">
      <Image
        src={Frame}
        alt="frame"
        fill
        priority
        quality={100}
        className="object-cover"
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        {/* card */}
        <div
          className="
      w-full
      max-w-[510px]
      min-h-[450px]
      md:min-h-[570px]
      bg-white/85
      backdrop-blur-xs
      rounded-[24px]
      border border-white/20
      shadow-xl
    "
        >
          
          <div className="flex justify-center items-center">
            <LogoHeader subtitleColor="text-[#C5A57299]" />
          </div>
          {/* circle of check icon */}
          <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <div className="w-10 h-10 bg-[#c89f4a] rounded-full flex items-center justify-center">
              <FaCheck className="text-white text-2xl" />
            </div>
          </div>
          <div className="flex flex-col items-center justify-center text-center p-3  gap-3">
            <p className="text-[#0f1e2d] text-2xl md:text-3xl font-semibold">
              Welcome to the Horizon
            </p>

            <span className="text-gray-600 text-sm md:text-base leading-relaxed max-w-sm">
              Your journey into the North Coast's most exclusive property
              collection has officially begun.
            </span>
          </div>
          {/* BUTTONS */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 p-3">
            <button
              onClick={handleGoToDashboard}
              className="text-sm text-white shadow-lg border border-[#c9a04a] cursor-pointer rounded-full bg-[#c9a04a] px-8 py-2.5 w-full md:w-auto"
            >
              Go to Dashboard
            </button>

            <button
              onClick={handleBrowseProperties}
              className="text-sm text-black border border-black rounded-full cursor-pointer bg-transparent px-8 py-2.5 w-full md:w-auto"
            >
              Browse Properties
            </button>
          </div>
          <hr className="w-75 mx-auto border-t border-gray-300 mt-4" />
          <span className="text-gray-600 text-xs font-semibold tracking-[0.25em] uppercase  p-4 flex items-center justify-center">
            MEMBERSHIP CONFIRMED
          </span>{" "}
        </div>
      </div>
    </div>
  );
}
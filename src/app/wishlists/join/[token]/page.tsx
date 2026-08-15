"use client";

import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2, AlertCircle, AlertTriangle, ShieldAlert, CheckCircle2, ArrowRight } from "lucide-react";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import { getAuthToken, ApiError } from "@/src/lib/api/client";
import { joinWishlist } from "@/src/lib/api/wishlists";

interface JoinPageProps {
  params: Promise<{
    token: string;
  }>;
}

type ErrorState = {
  type: "removed" | "not_found" | "limit_reached" | "rate_limited" | "generic";
  message: string;
  canRetry: boolean;
};

function getDashboardWishlistUrl(wishlistId?: string): string {
  let base = "/renter/wishlist";
  if (typeof window !== "undefined") {
    try {
      const rawUser = localStorage.getItem("user");
      if (rawUser) {
        const user = JSON.parse(rawUser);
        const role = user?.role;
        if (role === "owner") base = "/owner/stay/wishlist";
        else if (role === "broker") base = "/broker/wishlist";
        else base = "/renter/wishlist";
      }
    } catch {
      // fallback
    }
  }
  return wishlistId ? `${base}?active=${encodeURIComponent(wishlistId)}` : base;
}

export default function WishlistJoinPage({ params }: JoinPageProps) {
  const resolvedParams = use(params);
  const token = resolvedParams.token;

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [successData, setSuccessData] = useState<{ wishlist_id: string; name?: string; already_member?: boolean } | null>(null);
  const [errorState, setErrorState] = useState<ErrorState | null>(null);

  const joinAttemptedRef = useRef(false);

  const attemptJoin = async (targetToken: string) => {
    setLoading(true);
    setErrorState(null);

    const authToken = getAuthToken();
    if (!authToken) {
      // Store pending token in session storage as fallback
      if (typeof window !== "undefined") {
        sessionStorage.setItem("sahely_pending_join_token", targetToken);
      }
      const returnUrl = `/wishlists/join/${encodeURIComponent(targetToken)}`;
      router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }

    try {
      const data = await joinWishlist(targetToken);
      setSuccessData(data);
      
      // Dispatch update event so any background cache/store reflects the new membership
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("sahely_pending_join_token");
        window.dispatchEvent(new Event("wishlist-membership-updated"));
      }

      // Navigate into the collection
      const targetWishlistId = data.wishlist_id;
      const destination = getDashboardWishlistUrl(targetWishlistId);
      
      // Short delay so the user sees a smooth feedback or direct redirect
      setTimeout(() => {
        router.push(destination);
      }, 1000);
    } catch (err: unknown) {
      setLoading(false);

      if (err instanceof ApiError) {
        const status = err.status;
        const body = err.data as { error?: { code?: string; message?: string }; message?: string } | undefined;
        const errCode = body?.error?.code;
        const errMsg = body?.error?.message || body?.message || err.message;

        // 1. 403 + code: "ERR_WISHLIST_MEMBER_REMOVED"
        if (status === 403 && (errCode === "ERR_WISHLIST_MEMBER_REMOVED" || errMsg.toLowerCase().includes("removed"))) {
          setErrorState({
            type: "removed",
            message: errMsg || "You were removed from this collection. The owner must re-invite you.",
            canRetry: false,
          });
          return;
        }

        // 2. 404 -> Link invalid/expired/not found (generic without implying specific reason)
        if (status === 404) {
          setErrorState({
            type: "not_found",
            message: "This link is invalid, expired, or the collection no longer exists.",
            canRetry: false,
          });
          return;
        }

        // 3. 400 -> Joined collection limit reached
        if (status === 400 && (errCode === "ERR_WISHLIST_LIMIT" || errMsg.toLowerCase().includes("limit"))) {
          setErrorState({
            type: "limit_reached",
            message: errMsg || "You have reached the maximum number of joined collections (50).",
            canRetry: false,
          });
          return;
        }

        // 4. 429 -> Rate limited
        if (status === 429) {
          setErrorState({
            type: "rate_limited",
            message: "Too many join requests. Please try again in a few moments.",
            canRetry: true,
          });
          return;
        }

        // Other HTTP status
        setErrorState({
          type: "generic",
          message: errMsg || "Unable to join wishlist.",
          canRetry: true,
        });
      } else {
        const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
        setErrorState({
          type: "generic",
          message: msg,
          canRetry: true,
        });
      }
    }
  };

  useEffect(() => {
    if (!token) {
      setErrorState({
        type: "not_found",
        message: "This link is invalid, expired, or the collection no longer exists.",
        canRetry: false,
      });
      setLoading(false);
      return;
    }

    if (!joinAttemptedRef.current) {
      joinAttemptedRef.current = true;
      attemptJoin(token);
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F4EBE1] flex flex-col justify-between items-center px-4 py-8 relative font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
        .serif-heading { font-family: 'Playfair Display', Georgia, serif; }
      `}</style>

      {/* Header Logo */}
      <div className="w-full max-w-md flex justify-center py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image src={sahelyLogo} alt="Sahely" width={40} height={40} className="object-contain" />
          <span className="font-semibold text-xl tracking-[0.2em] uppercase text-[#1B2A41]">
            SAHELY
          </span>
        </Link>
      </div>

      {/* Main Content Card */}
      <div className="w-full max-w-md bg-white rounded-[28px] p-8 shadow-xl border border-[#1B2A41]/5 text-center relative overflow-hidden">
        
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#C5A572]/10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-[#C5A572] animate-spin" />
            </div>
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              Joining Collection
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs">
              Verifying your invitation and opening the shared collection…
            </p>
          </div>
        )}

        {!loading && successData && (
          <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
            </div>
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              {successData.already_member ? "Welcome Back!" : "Joined Successfully!"}
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              {successData.name ? (
                <>You have access to <strong className="text-[#1B2A41]">{successData.name}</strong>.</>
              ) : (
                "You now have access to this curated collection."
              )}
            </p>
            <div className="pt-4 w-full">
              <button
                onClick={() => router.push(getDashboardWishlistUrl())}
                className="w-full bg-[#1B2A41] hover:bg-[#243652] text-white py-3.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <span>View Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {!loading && errorState && (
          <div className="py-6 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              errorState.type === "removed"
                ? "bg-red-50 text-red-600"
                : errorState.type === "rate_limited"
                ? "bg-amber-50 text-amber-600"
                : "bg-gray-100 text-gray-600"
            }`}>
              {errorState.type === "removed" ? (
                <ShieldAlert className="w-8 h-8 stroke-[2]" />
              ) : errorState.type === "rate_limited" ? (
                <AlertTriangle className="w-8 h-8 stroke-[2]" />
              ) : (
                <AlertCircle className="w-8 h-8 stroke-[2]" />
              )}
            </div>

            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              {errorState.type === "removed"
                ? "Access Denied"
                : errorState.type === "rate_limited"
                ? "Please Slow Down"
                : errorState.type === "limit_reached"
                ? "Limit Reached"
                : "Invitation Unavailable"}
            </h2>

            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              {errorState.message}
            </p>

            <div className="pt-4 w-full space-y-2.5">
              {errorState.canRetry && (
                <button
                  onClick={() => attemptJoin(token)}
                  className="w-full bg-[#1B2A41] hover:bg-[#243652] text-white py-3.5 rounded-full text-sm font-semibold transition-all cursor-pointer shadow-md"
                >
                  Try Again
                </button>
              )}
              <button
                onClick={() => router.push(getDashboardWishlistUrl())}
                className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-[#1B2A41] py-3 rounded-full text-sm font-semibold transition-all cursor-pointer"
              >
                Go to My Wishlists
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Footer copyright */}
      <div className="text-center text-xs text-gray-400 py-4">
        © 2024 Sahely. Luxury Living on the North Coast.
      </div>
    </div>
  );
}

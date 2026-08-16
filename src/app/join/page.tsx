"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, AlertCircle } from "lucide-react";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import { getAuthToken, ApiError } from "@/src/lib/api/client";
import { resolveReferralCode, linkBrokerInvitation } from "@/src/lib/api/referral";
import { getMyProfile } from "@/src/lib/api/profile";
import { getMyProperties } from "@/src/services/ownerPropertyService";
import type { ReferralInviter } from "@/src/types/referral";
import { UserAvatar } from "@/src/components/shared/UserAvatar/UserAvatar";
import Button from "@/src/components/ui/Button";
import Loader from "@/src/components/ui/loader";

type VisitorState =
  | { kind: "checking" }
  | { kind: "guest" }
  | { kind: "linkable" }
  | { kind: "blocked"; role?: string }
  | { kind: "error" }
  | { kind: "linked"; brokerName?: string };

function getDashboardPath(role?: string): string {
  if (role === "owner") return "/owner/dashboard";
  if (role === "broker") return "/broker/dashboard";
  return "/renter/dashboard";
}

function JoinPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("ref") ?? "";

  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const [inviteType, setInviteType] = useState<"broker" | "user" | undefined>(undefined);
  const [inviter, setInviter] = useState<ReferralInviter | undefined>(undefined);
  const [visitor, setVisitor] = useState<VisitorState>({ kind: "checking" });

  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const resolveAttemptedRef = useRef(false);

  useEffect(() => {
    if (!code) {
      setInvalid(true);
      setLoading(false);
      return;
    }

    if (resolveAttemptedRef.current) return;
    resolveAttemptedRef.current = true;

    (async () => {
      try {
        const res = await resolveReferralCode(code);
        if (!res.data.valid) {
          setInvalid(true);
          setLoading(false);
          return;
        }

        setInviteType(res.data.type);
        setInviter(res.data.inviter);
        setLoading(false);

        const authToken = getAuthToken();
        if (!authToken) {
          setVisitor({ kind: "guest" });
          return;
        }

        let profile;
        try {
          profile = await getMyProfile();
        } catch {
          // Profile lookup failed (e.g. expired session) — fall back to the
          // signed-out experience so the visitor can still sign up.
          setVisitor({ kind: "guest" });
          return;
        }

        const role = profile.data.role;

        if (role === "owner") {
          try {
            const properties = await getMyProperties();
            setVisitor(
              properties.length === 0 ? { kind: "linkable" } : { kind: "blocked", role }
            );
          } catch {
            // A real API failure (network/server), not "not signed in" — the
            // visitor IS an authenticated owner, so don't show the signup UI.
            setVisitor({ kind: "error" });
          }
        } else {
          setVisitor({ kind: "blocked", role });
        }
      } catch {
        setInvalid(true);
        setLoading(false);
      }
    })();
  }, [code]);

  const handleLink = async () => {
    setLinking(true);
    setLinkError(null);
    try {
      const res = await linkBrokerInvitation(code);
      if (res.data.linked) {
        const broker = res.data.broker;
        setVisitor({
          kind: "linked",
          brokerName: broker ? `${broker.first_name} ${broker.last_name}`.trim() : undefined,
        });
        setTimeout(() => {
          router.push("/owner/properties/new");
        }, 1200);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setLinkError(err.message);
      } else {
        setLinkError("Something went wrong. Please try again.");
      }
    } finally {
      setLinking(false);
    }
  };

  const inviterName = inviter ? `${inviter.first_name} ${inviter.last_name}`.trim() : "";
  const returnUrl = `/join?ref=${encodeURIComponent(code)}`;

  return (
    <div className="min-h-screen bg-[#F4EBE1] flex flex-col justify-between items-center px-4 py-8 relative font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
        .serif-heading { font-family: 'Playfair Display', Georgia, serif; }
      `}</style>

      <div className="w-full max-w-md flex justify-center py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image src={sahelyLogo} alt="Sahely" width={40} height={40} className="object-contain" />
          <span className="font-semibold text-xl tracking-[0.2em] uppercase text-[#1B2A41]">
            SAHELY
          </span>
        </Link>
      </div>

      <div className="w-full max-w-md bg-white rounded-[28px] p-8 shadow-xl border border-[#1B2A41]/5 text-center relative overflow-hidden">
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <Loader size="lg" />
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              Checking Invitation
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs">
              Verifying your invitation link…
            </p>
          </div>
        )}

        {!loading && invalid && (
          <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 stroke-[2]" />
            </div>
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              Invitation Unavailable
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              This invitation link is not valid.
            </p>
            <div className="pt-4 w-full">
              <Link href="/" className="block">
                <Button variant="secondary" className="w-full">
                  Go to Homepage
                </Button>
              </Link>
            </div>
          </div>
        )}

        {!loading && !invalid && visitor.kind === "checking" && (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <Loader size="lg" />
            <p className="text-sm text-[#5E6470] max-w-xs">
              Checking your account…
            </p>
          </div>
        )}

        {!loading && !invalid && (visitor.kind === "guest" || visitor.kind === "linkable") && (
          <div className="py-6 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <UserAvatar name={inviterName || "?"} avatarUrl={inviter?.avatar_url ?? undefined} size="lg" />
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              {inviterName} invited you to Sahely
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              {inviteType === "broker"
                ? "Join Sahely as a broker partner and start earning commission on referred properties."
                : "Sign up to explore Sahely's most exclusive North Coast properties."}
            </p>

            <div className="pt-4 w-full space-y-2.5">
              {visitor.kind === "guest" && (
                <>
                  <Link href={`/signup?ref=${encodeURIComponent(code)}`} className="block">
                    <Button variant="dark" className="w-full">
                      <span>Create your account</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link
                    href={`/login?redirect=${encodeURIComponent(returnUrl)}`}
                    className="block"
                  >
                    <Button variant="secondary" className="w-full">
                      Already have an account? Log in
                    </Button>
                  </Link>
                </>
              )}

              {visitor.kind === "linkable" && (
                <>
                  <Button
                    variant="dark"
                    className="w-full"
                    onClick={handleLink}
                    isLoading={linking}
                  >
                    <span>Link my account &amp; continue</span>
                    {!linking && <ArrowRight className="w-4 h-4" />}
                  </Button>
                  {linkError && (
                    <p className="text-sm text-red-500 pt-1">{linkError}</p>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {!loading && !invalid && visitor.kind === "blocked" && (
          <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 stroke-[2]" />
            </div>
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              Invitation Unavailable
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              This invitation can&apos;t be applied to your account.
            </p>
            <div className="pt-4 w-full">
              <Link href={getDashboardPath(visitor.role)} className="block">
                <Button variant="secondary" className="w-full">
                  Go to My Dashboard
                </Button>
              </Link>
            </div>
          </div>
        )}

        {!loading && !invalid && visitor.kind === "error" && (
          <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 stroke-[2]" />
            </div>
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              Something Went Wrong
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              We couldn&apos;t check your account right now. Please try again.
            </p>
            <div className="pt-4 w-full">
              <Button variant="dark" className="w-full" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </div>
        )}

        {!loading && !invalid && visitor.kind === "linked" && (
          <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ArrowRight className="w-8 h-8 stroke-[2.2]" />
            </div>
            <h2 className="serif-heading text-2xl font-bold text-[#1B2A41]">
              You&apos;re Linked!
            </h2>
            <p className="text-sm text-[#5E6470] max-w-xs leading-relaxed">
              {visitor.brokerName
                ? `${visitor.brokerName} is now your broker. Taking you to add your first property…`
                : "Taking you to add your first property…"}
            </p>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-gray-400 py-4">
        © 2024 Sahely. Luxury Living on the North Coast.
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-[#F4EBE1]">
          <Loader size="lg" />
        </div>
      }
    >
      <JoinPageContent />
    </Suspense>
  );
}

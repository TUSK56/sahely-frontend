"use client";

import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import verImg from "@/public/images/verImg.png"
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import AuthNav from "@/src/components/ui/AuthNav";
import { sendPhoneOtp, verifyPhoneOtp } from "@/src/lib/api/registration";
import { ApiError } from "@/src/lib/api/client";
import { getSessionId, saveRegistrationDraft, getRegistrationDraft } from "@/src/lib/registration-store";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 4;
const CODE_LENGTH = 6;
const RESEND_SECONDS = 57;

function maskPhoneNumber(phone: string): string {
  if (!phone) return "";
  const clean = phone.replace(/[^\d+]/g, "");
  if (clean.length < 7) {
    return clean.slice(0, 3) + "***" + clean.slice(-2);
  }
  if (clean.startsWith("+20") && clean.length >= 12) {
    const country = "+20";
    const prefix = clean.slice(3, 6);
    const last = clean.slice(-2);
    const maskedLength = clean.length - 8;
    const asterisks = "*".repeat(Math.max(3, maskedLength));
    return `${country} ${prefix} ${asterisks} ${last}`;
  } else if (clean.startsWith("+") && clean.length >= 10) {
    const countryEnd = clean.length - 10;
    const country = clean.slice(0, countryEnd + 1);
    const prefix = clean.slice(countryEnd + 1, countryEnd + 4);
    const last = clean.slice(-2);
    const asterisks = "*".repeat(clean.length - country.length - prefix.length - 2);
    return `${country} ${prefix} ${asterisks} ${last}`;
  } else {
    const prefix = clean.slice(0, 4);
    const last = clean.slice(-2);
    const asterisks = "*".repeat(Math.max(3, clean.length - 6));
    return `${prefix} ${asterisks} ${last}`;
  }
}

export default function verification() {
  const router = useRouter();
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [maskedPhone, setMaskedPhone] = useState<string>("");
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const hasSentInitialOtp = useRef(false);
  const sessionId = useRef<string | null>(null);

  // Send the initial OTP once the page loads
  useEffect(() => {
    const id = getSessionId();
    sessionId.current = id;

    if (!id) {
      setError("Session expired. Please go back to account selection and start again.");
      router.push("/ChooseRolePage");
      return;
    }

    const draft = getRegistrationDraft();
    let phoneVal = (draft.phone as string) || "";
    if (!phoneVal && draft.data) {
      const data = draft.data as Record<string, any>;
      phoneVal = data.phone || data.user?.phone || "";
    }
    if (phoneVal) {
      setMaskedPhone(maskPhoneNumber(phoneVal));
    }

    // Prevent duplicate OTP requests (e.g. React Strict Mode in dev, page refreshes)
    const sentKey = `sahely_otp_sent_${id}`;
    if (sessionStorage.getItem(sentKey)) {
      return;
    }

    if (hasSentInitialOtp.current) return;
    hasSentInitialOtp.current = true;

    sendPhoneOtp(id)
      .then(() => {
        sessionStorage.setItem(sentKey, "true");
      })
      .catch((err) => {
        hasSentInitialOtp.current = false;
        const message =
          err instanceof ApiError ? err.message : "Couldn't send the verification code. Try Resend.";
        setError(message);
      });
  }, [router]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    setError("");
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    if (value && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!pasted) return;
    const newCode = [...Array(CODE_LENGTH).fill("")];
    pasted.split("").forEach((char, i) => { newCode[i] = char; });
    setCode(newCode);
    inputRefs.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  };

  const handleConfirm = async () => {
    const fullCode = code.join("");
    if (fullCode.length < CODE_LENGTH) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    if (!sessionId.current) {
      setError("Session expired. Please go back to account selection and start again.");
      router.push("/ChooseRolePage");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await verifyPhoneOtp(sessionId.current, fullCode);
      saveRegistrationDraft({ ...response, phoneVerified: true });
      router.push("/identity-verification"); // next step
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Invalid code. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend || !sessionId.current) return;
    setCanResend(false);
    setCountdown(RESEND_SECONDS);
    setCode(Array(CODE_LENGTH).fill(""));
    setError("");
    inputRefs.current[0]?.focus();

    setIsResending(true);
    try {
      await sendPhoneOtp(sessionId.current);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Couldn't resend the code. Please try again.";
      setError(message);
      setCanResend(true); // allow the user to retry immediately if it fails
    } finally {
      setIsResending(false);
    }
  };

  const progress = (CURRENT_STEP / TOTAL_STEPS) * 100;

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-white">
      {/* mobile navbar */}
      <AuthNav />
      {/* ── LEFT HERO ── */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col overflow-hidden">
        <div className="absolute " />
        <Image src={verImg} fill priority className="object-cover" alt="Verification hero background"/>
        <div className="absolute inset-0 bg-[linear-gradient(0deg,_#0F1E2D_5%,_rgba(15,30,45,0.4)_80%,_rgba(15,30,45,0)_100%)]" />

        {/* Logo top-left */}
        <div className="relative z-10 p-8 flex items-center gap-3">
          <div className="flex items-center justify-center w-14 h-14 bg-white rounded-full">
            <Image src={sahelyLogo} width={50} height={50} alt="Sahely logo" />
          </div>
          <span className="text-white font-bold text-xl">Sahely</span>
        </div>

        {/* Center content */}
        <div className="relative z-10 flex flex-col justify-center flex-1 p-10 pb-32">
          <p className="text-[#c89f4a] text-xs tracking-[0.3em] uppercase mb-3 flex items-center gap-2">
            Marhaba <span className="w-8 h-px bg-[#c89f4a] inline-block" />
          </p>
          <h2 className="text-white text-3xl xl:text-4xl font-bold leading-tight mb-4 max-w-lg">
            Enjoy the luxury North Coast experience.
          </h2>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-px h-7 bg-[#c89f4a]" />
            <span className="text-white/60 text-sm max-w-xs leading-relaxed">
              We believe security is the foundation of luxury.
            </span>
          </div>
          <p className="text-white/40 text-xs leading-relaxed max-w-sm">
            Identity verification ensures a safe and exceptional community for all,
            maintaining the high standards of exclusivity our guests and owners deserve.
          </p>

     
        </div>
      </div>

      {/* ── RIGHT FORM ── */}
      <div className="w-full lg:w-1/2 flex flex-col bg-[#fafaf8] overflow-y-auto">
        <div className="flex flex-col justify-center flex-1 px-4 py-8">
          <div className="w-full max-w-[460px] mx-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-400 font-medium tracking-widest uppercase">
                Step {CURRENT_STEP} of {TOTAL_STEPS}
              </span>
              <span className="text-xs font-semibold text-[#c89f4a]">
                {progress}% Complete
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-1 bg-gray-200 rounded-full mb-8 overflow-hidden">
              <div
                className="h-full bg-[#c89f4a] rounded-full transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Heading */}
            <h1 className="text-[#1a1f2e] text-3xl font-bold leading-tight">
              Secure Your Identity —<br />Phone Verification
            </h1>
            <p className="text-gray-400 text-sm mb-8 leading-relaxed max-w-sm">
              We have sent a 6-digit verification code to your mobile number{" "}
              <span className="text-gray-600 font-medium">{maskedPhone || "+20 101 ***** 68"}</span>
            </p>

            {/* OTP inputs */}
            <div className="flex gap-3 mb-2 justify-between">
              {Array.from({ length: CODE_LENGTH }).map((_, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={code[i]}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={i === 0 ? handlePaste : undefined}
                  className={[
                    "w-full aspect-square max-w-[64px] text-center text-xl font-bold rounded-xl border-2 outline-none transition-all duration-150 bg-white",
                    code[i] ? "border-[#c89f4a] text-[#1a1f2e] shadow-sm" : "border-gray-200 text-gray-300",
                    error ? "border-red-400" : "focus:border-[#c89f4a] focus:ring-2 focus:ring-[#c89f4a]/20",
                  ].join(" ")}
                />
              ))}
            </div>

            {error && <p className="text-red-500 text-xs mb-4">{error}</p>}

            {/* Confirm button */}
            <button
              onClick={handleConfirm}
              disabled={isLoading || code.join("").length < CODE_LENGTH}
              className="w-full mt-6 py-4 rounded-full bg-[#c89f4a] hover:bg-[#b08a38] active:scale-[0.98] text-white text-sm font-bold uppercase tracking-[3px] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>Confirm Code <span className="text-base">→</span></>
              )}
            </button>

            {/* Resend */}
            <p className="text-center text-sm text-gray-400 mt-6">
              Didn&apos;t receive the code?{" "}
              {canResend ? (
                <button
                  onClick={handleResend}
                  disabled={isResending}
                  className="text-[#c89f4a] font-semibold hover:underline disabled:opacity-50"
                >
                  {isResending ? "Sending..." : "Resend now"}
                </button>
              ) : (
                <span className="text-gray-500 font-medium">
                  Resend in <span className="text-[#1a1f2e] font-bold">{formatTime(countdown)}</span>
                </span>
              )}
            </p>

            {/* Back link */}
            <div className="flex justify-center mt-6">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                <span>‹</span>
                Back to edit phone number
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
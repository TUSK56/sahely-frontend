"use client";

import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import verImg from "@/public/images/verImg.png";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import AuthNav from "@/src/components/ui/AuthNav";
import { verifyEmailOtp } from "@/src/lib/api/registration";
import { ApiError } from "@/src/lib/api/client";
import { getSessionId, saveRegistrationDraft } from "@/src/lib/registration-store";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 3;
const CODE_LENGTH = 6;

export default function EmailVerification() {
  const router = useRouter();
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const sessionId = useRef<string | null>(null);

  useEffect(() => {
    const id = getSessionId();
    sessionId.current = id;

    if (!id) {
      setError("Session expired. Please go back to account selection and start again.");
      router.push("/ChooseRolePage");
    }
  }, [router]);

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
      const response = await verifyEmailOtp(sessionId.current, fullCode);
      saveRegistrationDraft({ ...response, emailVerified: true });
      router.push("/verification"); // next step: phone verification
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Invalid code. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const progress = (CURRENT_STEP / TOTAL_STEPS) * 100;

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row overflow-hidden">
      <AuthNav />
      <div className="relative hidden lg:flex lg:w-[45%] xl:w-1/2 flex-col overflow-hidden">
        <Image src={verImg} fill priority className="object-cover" alt="" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,_#0F1E2D_5%,_rgba(15,30,45,0.4)_80%,_rgba(15,30,45,0)_100%)]" />

        <div className="relative z-10 p-8 flex items-center gap-3">
          <div className="flex items-center justify-center w-14 h-14 bg-white rounded-full">
            <Image src={sahelyLogo} width={50} height={50} alt="Sahely logo" />
          </div>
          <span className="text-white font-bold text-xl">Sahely</span>
        </div>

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

      <div className="w-full lg:w-[55%] xl:w-1/2 flex flex-col bg-[#fafaf8] overflow-y-auto">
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

            <div className="h-1 bg-gray-200 rounded-full mb-8 overflow-hidden">
              <div
                className="h-full bg-[#c89f4a] rounded-full transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>

            <h1 className="text-[#1a1f2e] text-3xl font-bold leading-tight">
              Secure Your Identity —<br />Email Verification
            </h1>
            <p className="text-gray-400 text-sm mb-8 leading-relaxed max-w-sm">
              We have sent a 6-digit verification code to your email address.
            </p>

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

            <div className="flex justify-center mt-6">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                <span>‹</span>
                Back to edit details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
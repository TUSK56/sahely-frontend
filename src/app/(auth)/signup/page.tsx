"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaEyeSlash, FaEye } from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import signupImg from "@/public/images/signupImg.png";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import { registerStep2 } from "@/src/lib/api/registration";
import { resolveReferralCode } from "@/src/lib/api/referral";
import { ApiError } from "@/src/lib/api/client";
import { getSessionId, saveRegistrationDraft } from "@/src/lib/registration-store";
import PhoneNumberInput, {
  PHONE_REGEX,
} from "@/src/components/shared/PhoneNumberInput";
import AuthNav from "@/src/components/ui/AuthNav";

interface FormData {
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  dateOfBirth: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

interface FormErrors {
  fullName?: string;
  phoneNumber?: string;
  emailAddress?: string;
  dateOfBirth?: string;
  password?: string;
  confirmPassword?: string;
  agreeToTerms?: string;
}

export default function Page() {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    phoneNumber: "",
    emailAddress: "",
    dateOfBirth: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step] = useState(2);
  const totalSteps = 5;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [referralCode, setReferralCode] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const refFromUrl = new URLSearchParams(window.location.search).get("ref");
      if (refFromUrl) {
        localStorage.setItem("sahely_referral_code", refFromUrl);
        return refFromUrl;
      }
      return localStorage.getItem("sahely_referral_code");
    }
    return null;
  });
  const [inviterName, setInviterName] = useState<string | null>(null);

  // Best-effort cosmetic lookup: resolves the raw code to the inviter's name
  // for the banner below. referral_code itself (sent to registerStep2) never
  // depends on this — if the lookup fails or is still pending, the banner
  // just falls back to showing the raw code.
  useEffect(() => {
    if (!referralCode) return;
    let cancelled = false;

    resolveReferralCode(referralCode)
      .then((res) => {
        if (cancelled) return;
        if (res.data.valid && res.data.inviter) {
          const name = `${res.data.inviter.first_name} ${res.data.inviter.last_name}`.trim();
          if (name) setInviterName(name);
        }
      })
      .catch(() => {
        // Leave inviterName unset — banner falls back to the raw code.
      });

    return () => {
      cancelled = true;
    };
  }, [referralCode]);

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = "Name must be at least 3 characters";
    }

    const cleanedPhone = formData.phoneNumber.replace(/\s/g, "");
    const nationalDigits = cleanedPhone.replace(/^\+\d{1,3}/, "").replace(/\D/g, "");
    if (!nationalDigits) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!PHONE_REGEX.test(cleanedPhone)) {
      newErrors.phoneNumber =
        "Enter a valid phone number with country code (e.g. +201001234567)";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.emailAddress.trim()) {
      newErrors.emailAddress = "Email address is required";
    } else if (!emailRegex.test(formData.emailAddress)) {
      newErrors.emailAddress = "Enter a valid email address";
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const dob = new Date(formData.dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      if (age < 18) {
        newErrors.dateOfBirth = "You must be at least 18 years old";
      }
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(formData.password)) {
      newErrors.password =
        "Password must include at least one uppercase letter and one number";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "You must agree to the Terms of Service";
    }

    return newErrors;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const sessionId = getSessionId();
    if (!sessionId) {
      setSubmitError("Session expired. Please go back to account selection and start again.");
      router.push("/ChooseRolePage");
      return;
    }

    setIsLoading(true);
    try {
      const response = await registerStep2(sessionId, {
        full_name: formData.fullName.trim(),
        email: formData.emailAddress.trim(),
        phone: formData.phoneNumber.replace(/\s/g, ""),
        date_of_birth: formData.dateOfBirth,
        password: formData.password,
        confirm_password: formData.confirmPassword,
        terms_accepted: formData.agreeToTerms,
        ...(referralCode ? { referral_code: referralCode } : {}),
      });

      saveRegistrationDraft({
        ...response,
        accountDetailsSubmitted: true,
        phone: formData.phoneNumber.replace(/\s/g, ""),
      });
      router.push("/email-verification");
    } catch (error) {
      if (error instanceof ApiError) {
        const responseBody = error.data as {
          error?: { field?: string };
          data?: { details?: string[] };
        };
        const field = responseBody?.error?.field;
        const details = responseBody?.data?.details;

        if (field === "email") {
          setErrors((prev) => ({ ...prev, emailAddress: error.message }));
        } else if (field === "phone") {
          setErrors((prev) => ({ ...prev, phoneNumber: error.message }));
        } else if (details && details.length > 0) {
          setSubmitError(details.join(" "));
        } else {
          setSubmitError(error.message);
        }
      } else {
        setSubmitError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-white">
      <AuthNav />
      {/* ── Left panel ── */}
      <div className="relative hidden lg:flex lg:w-[50%] xl:w-1/2 flex-col justify-between overflow-hidden">
        <Image src={signupImg} alt="sign up" fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Logo */}
        <div className="relative z-10 flex items-center justify-center gap-4 pt-12">
          <Image src={sahelyLogo} width={170} height={170} alt="Sahely logo" />
          <div className="flex flex-col">
            <span className="font-medium text-[48px] leading-none tracking-[9.6px] uppercase text-[#C5A572]">
              SAHELY
            </span>
            <div className="my-2 h-px w-25 mx-auto bg-[#C5A572]/30" />
            <span className="font-semibold text-[12px] leading-[12px] tracking-[4.8px] uppercase text-[#1A1A1A]">
              LUXURY NORTH COAST
            </span>
          </div>
        </div>

        <div className="relative z-10 p-8">
          <h2 className="text-white text-3xl xl:text-4xl font-semibold leading-tight mb-3">
            Elegance in every sunrise.
          </h2>
          <p className="text-white/55 text-sm xl:text-base max-w-sm leading-relaxed">
            Join an exclusive community of property owners and investors in
            Egypt&apos;s most sought-after coastal destination.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 overflow-y-auto bg-white">
        <div className="flex flex-col justify-center min-h-full px-6 py-6 sm:px-8">
          <div className="w-full max-w-[420px] mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 text-center lg:text-start">
              Create an account
            </h1>
            <p className="text-sm text-gray-500 mb-4">
              Complete your registration to access the most exclusive listings
              in the North Coast.
            </p>

            {/* Progress bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-[#C49A3C] uppercase tracking-widest">
                  Registration Progress
                </span>
                <span className="text-xs text-gray-400">
                  Step {step} of {totalSteps}
                </span>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C49A3C] rounded-full transition-all duration-500"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {/* Referral badge banner */}
            {referralCode && (
              <div className="mb-4 flex items-center justify-between gap-2.5 p-3 bg-[#C5A572]/10 border border-[#C5A572]/30 rounded-xl text-xs text-[#1A1A1A]">
                <div className="flex items-center gap-2 font-medium">
                  <span className="text-[14px]">🎁</span>
                  <span>
                    {inviterName ? (
                      <>Invited by <strong className="font-bold text-[#C49A3C]">{inviterName}</strong> — 15★ bonus will apply after check-in!</>
                    ) : (
                      <>Referred by <strong className="font-bold text-[#C49A3C]">{referralCode}</strong> — 15★ bonus will apply after check-in!</>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReferralCode(null);
                    if (typeof window !== "undefined") {
                      localStorage.removeItem("sahely_referral_code");
                    }
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-0.5 text-xs font-bold shrink-0 cursor-pointer"
                  aria-label="Dismiss referral"
                >
                  ✕
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <Field label="Full Name" error={errors.fullName}>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={inputClass(!!errors.fullName)}
                />
              </Field>

              <Field label="Phone Number" error={errors.phoneNumber}>
                <PhoneNumberInput
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(fullPhone) =>
                    setFormData((prev) => ({ ...prev, phoneNumber: fullPhone }))
                  }
                  hasError={!!errors.phoneNumber}
                  placeholder="1XX XXX XXXX"
                />
              </Field>

              <Field label="Email Address" error={errors.emailAddress}>
                <input
                  type="email"
                  name="emailAddress"
                  placeholder="testTest345@gmail.com"
                  value={formData.emailAddress}
                  onChange={handleChange}
                  className={inputClass(!!errors.emailAddress)}
                />
              </Field>

              <Field label="Date of Birth" error={errors.dateOfBirth}>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className={inputClass(!!errors.dateOfBirth)}
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Password" error={errors.password}>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      className={inputClass(!!errors.password) + " pr-10"}
                    />
                    <EyeToggle
                      show={showPassword}
                      onToggle={() => setShowPassword((v) => !v)}
                    />
                  </div>
                </Field>

                <Field label="Confirm Password" error={errors.confirmPassword}>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={inputClass(!!errors.confirmPassword) + " pr-10"}
                    />
                    <EyeToggle
                      show={showConfirmPassword}
                      onToggle={() => setShowConfirmPassword((v) => !v)}
                    />
                  </div>
                </Field>
              </div>

              {/* Shield notice */}
              <div className="flex gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600 leading-relaxed">
                <span className="mt-0.5 text-[#C49A3C] shrink-0">
                  <ShieldIcon />
                </span>
                <div>
                  <p className="font-semibold text-gray-700 mb-0.5">
                    Identity Verification Protocol
                  </p>
                  Our premium network requires a mandatory AI-Driven OCR Scan
                  and Liveness Check in the next step to ensure a secure
                  environment for all members.
                </div>
              </div>

              {/* Terms checkbox */}
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                    className="mt-0.5 w-4 h-4 accent-[#C49A3C] cursor-pointer"
                  />
                  <span className="text-xs text-gray-500">
                    I agree to the{" "}
                    <Link href="/terms" className="text-[#C49A3C] hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-[#C49A3C] hover:underline">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
                {errors.agreeToTerms && (
                  <p className="mt-1 text-xs text-red-500">{errors.agreeToTerms}</p>
                )}
              </div>

              {submitError && (
                <p className="text-center text-sm text-red-500">{submitError}</p>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 !rounded-full bg-[#C49A3C] hover:bg-[#b08830] active:scale-[0.98]
                  text-black font-semibold text-sm tracking-wide transition-all duration-200
                  disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black/40 border-t-white rounded-full animate-spin" />
                    Creating account…
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link href="/login" className="text-[#C49A3C] font-medium hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function inputClass(hasError: boolean) {
  return [
    "w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-150",
    "placeholder:text-gray-300 bg-white text-gray-900",
    "autofill:bg-white autofill:shadow-[0_0_0_1000px_white_inset] autofill:[-webkit-text-fill-color:#1a1f2e]",
    hasError
      ? "border-red-400 focus:ring-2 focus:ring-red-200"
      : "border-gray-200 focus:border-[#C49A3C] focus:ring-2 focus:ring-[#C49A3C]/20",
  ].join(" ");
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function EyeToggle({
  show,
  onToggle,
}: {
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
      aria-label={show ? "Hide password" : "Show password"}
    >
      {show ? <FaEye size={18} /> : <FaEyeSlash size={18} />}
    </button>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  );
}

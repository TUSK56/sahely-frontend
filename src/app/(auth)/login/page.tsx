"use client";
import { useState, useEffect, ChangeEvent, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import seaEntrance from "@/public/images/seaEntrance.png";
import biometric from "@/public/icons/biometric.png";
import checkIcon from "@/public/icons/checkIcon.png";
import container from "@/public/icons/container.png";
import { FaRegUser, FaEyeSlash, FaEye } from "react-icons/fa";
import { CiLock } from "react-icons/ci";
import AuthNav from "@/src/components/ui/AuthNav";
import LogoHeader from "@/src/components/ui/logoHeader";
import { login } from "@/src/lib/api/login";
import { API_BASE_URL, setAuthToken } from "@/src/lib/api/client";

interface LoginErrors {
  email?: string;
  password?: string;
  general?: string;
}

// Shared by the email/password submit path and the Google OAuth callback path
// (the accessToken branch below) so both resume a pending wishlist-join the
// same way — a `redirect` query param takes priority, falling back to the
// wishlist-join token stashed in sessionStorage before the redirect to login.
function resolvePostLoginDestination(searchParams: { get(key: string): string | null }): string {
  const redirectParam = searchParams.get("redirect");
  if (redirectParam && redirectParam.startsWith("/")) return redirectParam;

  const pendingToken =
    typeof window !== "undefined" ? sessionStorage.getItem("sahely_pending_join_token") : null;
  if (pendingToken) return `/wishlists/join/${encodeURIComponent(pendingToken)}`;

  return "/welcome";
}

function GoogleLogo() {
  return (
    <svg aria-hidden="true" className="h-[18px] w-[18px] shrink-0" viewBox="0 0 18 18">
      <path fill="#EA4335" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.797 2.716v2.259h2.909c1.703-1.568 2.684-3.875 2.684-6.616Z"/>
      <path fill="#4285F4" d="M9 18c2.43 0 4.467-.806 5.956-2.179l-2.909-2.259c-.806.54-1.837.859-3.047.859-2.342 0-4.325-1.581-5.033-3.706H.96v2.332A9 9 0 0 0 9 18Z"/>
      <path fill="#FBBC05" d="M3.967 10.715A5.41 5.41 0 0 1 3.685 9c0-.595.103-1.173.282-1.715V4.953H.96A9 9 0 0 0 0 9c0 1.452.348 2.828.96 4.047l3.007-2.332Z"/>
      <path fill="#34A853" d="M9 3.58c1.322 0 2.51.455 3.445 1.348l2.584-2.584C13.463.886 11.426 0 9 0A9 9 0 0 0 .96 4.953l3.007 2.332C4.675 5.16 6.658 3.58 9 3.58Z"/>
    </svg>
  );
}

function LoginPageContent() {
  const [activeTab, setActiveTab] = useState<"login" | "Signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [biometricError, setBiometricError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const errorParam = searchParams.get("error");
    const accessToken = searchParams.get("access_token") || searchParams.get("token");
    const refreshToken = searchParams.get("refresh_token");

    if (errorParam === "google_account_not_registered") {
      setErrors({
        general:
          "This Google account is not linked to a Sahely account. Please register first using the normal Sign Up flow.",
      });
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.delete("error");
        window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
      }
    } else if (accessToken) {
      setAuthToken(accessToken);
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      router.push(resolvePostLoginDestination(searchParams));
    }
  }, [searchParams, router]);

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setErrors({});
    try {
      const frontendLoginUrl = `${window.location.origin}/login`;
      const response = await fetch(`${API_BASE_URL}/auth/google?redirect=${encodeURIComponent(frontendLoginUrl)}`);
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      const json = await response.json();
      const authUrl = json?.data?.authUrl;
      if (!authUrl) {
        throw new Error("Google sign-in is temporarily unavailable. Please try again.");
      }
      window.location.href = authUrl;
    } catch (err) {
      setIsGoogleLoading(false);
      const message =
        err instanceof Error ? err.message : "Unable to start Google sign-in. Please try again.";
      setErrors({ general: message });
    }
  };

  const handleBiometricClick = () => {
    setBiometricError(
      "Biometric login requires an account. Please sign up first to enable Face ID / Touch ID."
    );
    setTimeout(() => {
      setBiometricError(null);
    }, 4000);
  };

  const validate = (): LoginErrors => {
    const newErrors: LoginErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      newErrors.email = "Email or username is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isValidEmail = emailRegex.test(trimmedEmail);
      const isValidUsername = trimmedEmail.length >= 3;
      if (!isValidEmail && !isValidUsername) {
        newErrors.email = "Enter a valid email or username (min. 3 characters)";
      }
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    return newErrors;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "email") setEmail(value);
    if (name === "password") setPassword(value);
    if (errors[name as keyof LoginErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});
    try {
      const data = await login({ email, password });
      console.log("Login response:", data);

      router.push(resolvePostLoginDestination(searchParams));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Invalid credentials. Please try again.";
      setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    [
      "w-full pl-9 pr-4 py-3 border rounded-xl text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none transition",
      hasError
        ? "border-red-400 focus:ring-2 focus:ring-red-200"
        : "border-gray-200 focus:ring-2 focus:ring-[#c89f4a]/30 focus:border-[#c89f4a]",
    ].join(" ");

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-white">
      <AuthNav />

      {/* ── Left panel 50% ── */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden">
        <Image
          src={seaEntrance}
          alt="Luxury North Coast"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

        <div className="relative z-10 flex flex-col gap-8 w-full px-10 h-full justify-between">
          <LogoHeader />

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

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-[#c89f4a] flex items-center justify-center bg-[#c89f4a]/10">
                <Image src={biometric} width={17} alt="biometric" />
              </div>
              <span className="text-white/80 text-sm">Biometric Identity Verification</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-[#c89f4a] flex items-center justify-center bg-[#c89f4a]/10">
                <Image src={container} width={15} alt="encryption" />
              </div>
              <span className="text-white/80 text-sm">Bank-Grade Encryption</span>
            </div>
          </div>

          <div className="text-center mb-12">
            <span className="text-xs text-white/70">
              © 2024 Sahely. Luxury Living on the North Coast.
            </span>
          </div>
        </div>
      </div>

      {/* ── Right panel 50% ── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center bg-white overflow-y-auto">
        <div className="w-full max-w-[450px] mx-auto px-6 py-6 sm:px-10">
          <div className="flex border-b border-gray-200 mb-8">
            <button
              onClick={() => setActiveTab("login")}
              className={`flex-1 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "login"
                  ? "border-b-2 border-[#c89f4a] text-[#1a1f2e]"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => router.push("/ChooseRolePage")}
              className={`flex-1 pb-3 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === "login"
                  ? "text-gray-400 hover:text-gray-600"
                  : "border-b-2 border-[#c89f4a] text-[#1a1f2e]"
              }`}
            >
              Signup
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 text-center lg:text-start">
            Welcome Back
          </h1>
          <p className="text-gray-400 text-sm mb-5">
            Access your private portal and saved properties.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                  name="email"
                  placeholder="Email or Username"
                  value={email}
                  onChange={handleChange}
                  className={inputClass(!!errors.email)}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email}</p>
              )}
            </div>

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
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={handleChange}
                  className={`${inputClass(!!errors.password)} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <FaEye size={18} /> : <FaEyeSlash size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password}</p>
              )}
              <div className="text-right mt-2">
                <button
                  type="button"
                  onClick={() => router.push("/reset-access")}
                  className="text-xs text-[#c89f4a] hover:underline"
                >
                  Forgot Access Code?
                </button>
              </div>
            </div>

            {errors.general && (
              <p className="text-center text-sm text-red-500">{errors.general}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#1a1f2e] hover:bg-[#252c3d] disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-full text-sm cursor-pointer font-medium flex items-center justify-center gap-2 transition-colors mt-2 shadow-xl"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  <Image src={checkIcon} width={15} alt="check" />
                  Secure Entrance
                </>
              )}
            </button>
          </form>

          <div className="mt-7">
            <p className="text-center text-[10px] tracking-widest text-gray-500 uppercase mb-4">
              Secure Biometric Entry
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleBiometricClick}
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm text-gray-500 hover:border-[#c89f4a]/50 hover:text-[#c89f4a] transition"
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Face ID
              </button>
              <button
                type="button"
                onClick={handleBiometricClick}
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm text-gray-500 hover:border-[#c89f4a]/50 hover:text-[#c89f4a] transition"
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.633-4.596a18.666 18.666 0 01-2.485 5.33" />
                </svg>
                Touch ID
              </button>
            </div>
            {biometricError && (
              <p className="text-center text-sm text-red-500 mt-3">{biometricError}</p>
            )}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="w-full mt-3 flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm text-gray-500 hover:border-[#c89f4a]/50 hover:text-[#1a1f2e] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isGoogleLoading ? (
                <span className="w-4 h-4 border-2 border-gray-300 border-t-[#4285F4] rounded-full animate-spin" />
              ) : (
                <GoogleLogo />
              )}
              <span>{isGoogleLoading ? "Connecting to Google…" : "Continue with Google"}</span>
            </button>
          </div>

          <div className="flex justify-center gap-6 mt-8 text-gray-400">
            <button type="button" className="text-[10px] tracking-widest uppercase hover:text-gray-500 transition">
              Help Center
            </button>
            <button type="button" className="text-[10px] tracking-widest uppercase hover:text-gray-500 transition">
              Guest Access
            </button>
            <button type="button" className="text-[10px] tracking-widest uppercase hover:text-gray-500 transition">
              Properties
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center bg-white">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1a1f2e]" />
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
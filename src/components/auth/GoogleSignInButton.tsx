"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

interface GoogleCredentialResponse { credential?: string; }

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (configuration: { client_id: string; callback: (response: GoogleCredentialResponse) => void; context?: "signin" | "signup" }) => void;
          prompt: (listener?: (notification: { isNotDisplayed(): boolean; isSkippedMoment(): boolean }) => void) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  context?: "signin" | "signup";
  disabled?: boolean;
  loading?: boolean;
  onCredential: (idToken: string) => Promise<void> | void;
  onError: (message: string) => void;
  className?: string;
}

function GoogleLogo() {
  return <svg aria-hidden="true" className="h-[18px] w-[18px] shrink-0" viewBox="0 0 18 18"><path fill="#EA4335" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.797 2.716v2.259h2.909c1.703-1.568 2.684-3.875 2.684-6.616Z"/><path fill="#4285F4" d="M9 18c2.43 0 4.467-.806 5.956-2.179l-2.909-2.259c-.806.54-1.837.859-3.047.859-2.342 0-4.325-1.581-5.033-3.706H.96v2.332A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.967 10.715A5.41 5.41 0 0 1 3.685 9c0-.595.103-1.173.282-1.715V4.953H.96A9 9 0 0 0 0 9c0 1.452.348 2.828.96 4.047l3.007-2.332Z"/><path fill="#34A853" d="M9 3.58c1.322 0 2.51.455 3.445 1.348l2.584-2.584C13.463.886 11.426 0 9 0A9 9 0 0 0 .96 4.953l3.007 2.332C4.675 5.16 6.658 3.58 9 3.58Z"/></svg>;
}

export default function GoogleSignInButton({ context = "signin", disabled = false, loading = false, onCredential, onError, className = "" }: GoogleSignInButtonProps) {
  const [scriptReady, setScriptReady] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const credentialHandlerRef = useRef(onCredential);
  const errorHandlerRef = useRef(onError);

  useEffect(() => { credentialHandlerRef.current = onCredential; }, [onCredential]);
  useEffect(() => { errorHandlerRef.current = onError; }, [onError]);

  useEffect(() => {
    if (!scriptReady || !clientId || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: clientId,
      context,
      callback: async ({ credential }) => {
        if (!credential) return errorHandlerRef.current("Google did not return a sign-in credential. Please try again.");
        try { await credentialHandlerRef.current(credential); } catch (error) { errorHandlerRef.current(error instanceof Error ? error.message : "Google sign-in failed. Please try again."); }
      },
    });
  }, [clientId, context, scriptReady]);

  const handleClick = () => {
    if (!clientId) return onError("Google sign-in is not configured. Please contact support.");
    const identity = window.google?.accounts?.id;
    if (!identity) return onError("Google sign-in is still loading. Please try again in a moment.");
    identity.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) onError("Google sign-in was not available. Please try again or use email and password.");
    });
  };

  return <>
    <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setScriptReady(true)} onError={() => onError("Unable to load Google sign-in. Check your connection and try again.")} />
    <button type="button" onClick={handleClick} disabled={disabled || loading} className={`flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 transition hover:border-[#c89f4a]/50 hover:text-[#1a1f2e] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}>
      {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#4285F4]" /> : <GoogleLogo />}
      {loading ? "Connecting to Google…" : "Login with Google"}
    </button>
  </>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, Check, CheckCircle2, ChevronLeft, Loader2, RefreshCw, ShieldCheck, Sun } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { FaceLivenessDetectorCore } from "@aws-amplify/ui-react-liveness";
import "@aws-amplify/ui-react/styles.css";

import { colors, fonts, radius, shadows } from "@/src/lib/tokens";
import { uploadIdentityVerificationImage } from "@/src/lib/api/uploads";
import { getVerificationStatus, scanVerificationQr, startLiveness, startVerification, submitLiveness, submitVerificationDocuments } from "@/src/lib/api/identity-verification";
import { getSessionId, saveRegistrationDraft } from "@/src/lib/registration-store";

type DesktopState = "starting" | "waiting" | "scanned" | "verified" | "in_review" | "failed" | "expired" | "error";
type Step = "connecting" | "selfie" | "selfiePreview" | "livenessSubmitting" | "front" | "frontPreview" | "back" | "backPreview" | "uploading" | "verifying" | "in_review" | "success" | "error";
type FlowPoint = "selfie" | "front" | "back" | "submitting" | "done";
type UploadState = "idle" | "uploading" | "uploaded" | "error";

function firstString(value: unknown, keys: string[]) {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  return keys.map((key) => record[key]).find((item): item is string => typeof item === "string" && item.length > 0);
}

interface ExtractedLiveness {
  id: string;
  region: string;
  credentials: {
    accessKeyId: string;
    secretAccessKey: string;
    sessionToken: string;
    expiration: string;
  };
}

function extractLivenessData(response: unknown): ExtractedLiveness {
  console.log("[LIVENESS-RESPONSE] Full raw response from /verification/liveness/start:", JSON.stringify(response, null, 2));

  if (!response || typeof response !== "object") {
    throw new Error("Liveness initialization failed: invalid response object received from backend.");
  }

  const rec = response as Record<string, unknown>;

  // Extract session ID
  const id = firstString(rec, ["liveness_session_id", "session_id", "id"]);
  if (!id) {
    throw new Error("Liveness initialization failed: missing required field 'liveness_session_id'.");
  }

  // Extract region
  const region = typeof rec.region === "string" && rec.region.length > 0 ? rec.region : "";
  if (!region) {
    throw new Error("Liveness initialization failed: missing required field 'region'.");
  }

  // Extract credentials
  const credsObj = (rec.credentials && typeof rec.credentials === "object" ? rec.credentials : rec) as Record<string, unknown>;

  const accessKeyId = firstString(credsObj, ["accessKeyId", "access_key_id", "AccessKeyId"]);
  const secretAccessKey = firstString(credsObj, ["secretAccessKey", "secret_access_key", "SecretAccessKey"]);
  const sessionToken = firstString(credsObj, ["sessionToken", "session_token", "SessionToken"]);
  const expiration = firstString(credsObj, ["expiration", "Expiration", "expires_at"]);

  const missing: string[] = [];
  if (!accessKeyId) missing.push("accessKeyId");
  if (!secretAccessKey) missing.push("secretAccessKey");
  if (!sessionToken) missing.push("sessionToken");
  if (!expiration) missing.push("expiration");

  if (missing.length > 0) {
    throw new Error(`Liveness initialization failed: missing required credential fields (${missing.join(", ")}).`);
  }

  return {
    id,
    region,
    credentials: {
      accessKeyId: accessKeyId!,
      secretAccessKey: secretAccessKey!,
      sessionToken: sessionToken!,
      expiration: expiration!,
    },
  };
}

export default function VerificationFlow() {
  const token = useSearchParams().get("qr_token");
  return token ? <MobileFlow qrToken={token} /> : <DesktopFlow />;
}

function DesktopFlow() {
  const router = useRouter();
  const [state, setState] = useState<DesktopState>("starting");
  const [message, setMessage] = useState("Creating your secure mobile verification session…");
  const [sessionId, setSessionId] = useState("");
  const [token, setToken] = useState("");
  const started = useRef(false);

  const createSession = async () => {
    const registrationId = getSessionId();
    if (!registrationId) return router.replace("/ChooseRolePage");
    setState("starting");
    try {
      const result = await startVerification(registrationId);
      const id = firstString(result, ["verification_session_id", "session_id", "id"]);
      const qr = firstString(result, ["qr_token", "token"]);
      if (!id || !qr) throw new Error("The verification service did not return a QR session.");
      setSessionId(id);
      setToken(qr);
      saveRegistrationDraft({ verification_session_id: id, qr_token: qr });
      setState("waiting");
      setMessage("Waiting for your phone to scan the QR code…");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not start verification.");
    }
  };

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      void createSession();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!sessionId || !["waiting", "scanned"].includes(state)) return;
    let cancelled = false;
    let timer: number | undefined;

    const stopPolling = () => {
      cancelled = true;
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };

    const poll = async () => {
      if (cancelled) return;
      try {
        const data = await getVerificationStatus(sessionId);
        if (cancelled) return;
        const stateVal = String(data.state ?? "").toLowerCase();
        const sessionStatusVal = String(data.session_status ?? "").toLowerCase();

        if (stateVal === "completed") {
          stopPolling();
          setState("verified");
          setMessage("Verification completed successfully. Please sign in to continue.");
          router.replace("/login");
          return;
        } else if (stateVal === "in_review") {
          stopPolling();
          setState("in_review");
          setMessage("Your documents are under manual review, we'll notify you once complete.");
        } else if (stateVal === "failed") {
          stopPolling();
          if (sessionStatusVal === "expired") {
            setState("expired");
            setMessage("This QR code expired.");
          } else if (sessionStatusVal === "liveness_passed") {
            setState("failed");
            setMessage("Document verification failed. Verification could not be completed.");
          } else {
            setState("failed");
            setMessage("Verification could not be completed.");
          }
        } else if (stateVal === "in_progress") {
          if (["in_progress", "liveness_passed", "qr_issued"].includes(sessionStatusVal)) {
            setState("scanned");
            setMessage("Phone connected — completing verification…");
          }
        } else {
          console.warn("Received unexpected verification state:", data.state, data);
        }
      } catch {
        /* the next poll retries */
      }
    };
    void poll();
    timer = window.setInterval(poll, 3000);
    return stopPolling;
  }, [router, sessionId, state]);

  const qr = token && typeof window !== "undefined" ? `${window.location.origin}/identity-verification?qr_token=${encodeURIComponent(token)}` : "";
  return (
    <DesktopShell title="Verify your identity from your phone" subtitle="Scan this secure QR code with your phone to take your selfie and photograph your ID.">
      <div className="flex flex-col items-center gap-5 p-6">
        {qr && !["expired", "in_review", "verified"].includes(state) ? (
          <QRCodeSVG value={qr} size={224} level="M" includeMargin />
        ) : state === "verified" ? (
          <CheckCircle2 className="m-12 h-16 w-16" style={{ color: colors.success }} />
        ) : state === "in_review" ? (
          <ShieldCheck className="m-12 h-16 w-16" style={{ color: colors.accent }} />
        ) : (
          <Loader2 className="m-20 h-10 w-10 animate-spin" style={{ color: colors.accent }} />
        )}
        <Notice message={message} error={["error", "failed", "expired"].includes(state)} />
        {["error", "failed", "expired"].includes(state) && (
          <button className="primary-button" onClick={() => void createSession()}>
            <RefreshCw className="h-4 w-4" /> Generate a new QR code
          </button>
        )}
      </div>
    </DesktopShell>
  );
}

function MobileFlow({ qrToken }: { qrToken: string }) {
  const [step, setStep] = useState<Step>("connecting");
  const [message, setMessage] = useState("Connecting securely…");
  const [sessionToken, setSessionToken] = useState("");
  const [livenessId, setLivenessId] = useState("");
  const [livenessRegion, setLivenessRegion] = useState("");
  const [livenessCredentials, setLivenessCredentials] = useState<{
    accessKeyId: string;
    secretAccessKey: string;
    sessionToken: string;
    expiration: string;
  } | null>(null);
  const [selfie] = useState<Blob>();
  const [front, setFront] = useState<Blob>();
  const [back, setBack] = useState<Blob>();
  const [frontUpload, setFrontUpload] = useState<UploadState>("idle");
  const [backUpload, setBackUpload] = useState<UploadState>("idle");
  const [retryDocument, setRetryDocument] = useState<"front" | "back">("front");
  const [traceLog, setTraceLog] = useState<string[]>([]);
  const [errorDetails, setErrorDetails] = useState<{
    endpoint?: string;
    status?: number;
    rawMessage?: string;
  } | null>(null);
  const initiated = useRef(false);

  const addTrace = (msg: string) => {
    const time = new Date().toISOString().substring(11, 19);
    setTraceLog((prev) => [...prev, `[${time}] ${msg}`]);
  };

  useEffect(() => {
    if (initiated.current) return;
    initiated.current = true;
    void (async () => {
      try {
        console.log(`[KYC-TRACE] scanVerificationQr start @ ${Date.now()}`);
        addTrace("scanVerificationQr start");
        const scan = await scanVerificationQr(qrToken);
        const token = firstString(scan, ["verification_session_token", "session_token"]);
        if (!token) throw new Error("This QR code is invalid or has expired.");
        setSessionToken(token);

        console.log(`[KYC-TRACE] startLiveness start (mount) @ ${Date.now()}`);
        addTrace("startLiveness start (mount)");
        const livenessRes = await startLiveness(token);
        console.log(`[KYC-TRACE] startLiveness success (mount) @ ${Date.now()}`, livenessRes);
        addTrace("startLiveness success (mount)");
        const data = extractLivenessData(livenessRes);

        setLivenessId(data.id);
        setLivenessRegion(data.region);
        setLivenessCredentials(data.credentials);
        setStep("selfie");
        setMessage("Center your face in the frame and follow the instructions.");
      } catch (error) {
        console.error(`[KYC-TRACE] mount error @ ${Date.now()}:`, error);
        addTrace(`mount error: ${error instanceof Error ? error.message : String(error)}`);
        setErrorDetails({
          endpoint: "scanVerificationQr / startLiveness",
          status: (error as { status?: number })?.status,
          rawMessage: error instanceof Error ? error.message : String(error),
        });
        setStep("error");
        setMessage(error instanceof Error ? error.message : "We couldn’t connect this phone to your session.");
      }
    })();
  }, [qrToken]);

  /*
  // TODO: dead code — selfie now handled entirely by AWS Face Liveness Session, no separate upload needed (confirmed with backend)
  const confirmSelfie = async () => {
    if (!sessionToken || !livenessId || !selfie) {
      console.warn(`[KYC-TRACE] confirmSelfie aborted missing state @ ${Date.now()}`, { hasToken: !!sessionToken, hasLivenessId: !!livenessId, hasSelfie: !!selfie });
      return;
    }
    console.log(`[KYC-TRACE] confirmSelfie entry ("Use this photo" clicked) @ ${Date.now()}`, { livenessId });
    setStep("livenessSubmitting");
    setMessage("Confirming your liveness…");
    try {
      console.log(`[KYC-TRACE] submitLiveness start @ ${Date.now()}`, { sessionToken, livenessId });
      const result = await submitLiveness(sessionToken, livenessId);
      console.log(`[KYC-TRACE] submitLiveness success @ ${Date.now()}`, result);
      const isLive = (result as { live?: boolean })?.live;
      if (isLive === false) {
        console.warn(`[KYC-TRACE] liveness check returned live: false @ ${Date.now()}`);
        try {
          console.log(`[KYC-TRACE] startLiveness start (retry refresh) @ ${Date.now()}`);
          const liveness = await startLiveness(sessionToken);
          console.log(`[KYC-TRACE] startLiveness success (retry refresh) @ ${Date.now()}`, liveness);
          const newLivenessId = firstString(liveness, ["liveness_session_id", "session_id", "id"]);
          if (!newLivenessId) throw new Error("Could not restart the liveness check.");
          setLivenessId(newLivenessId);
          setStep("selfie");
          setMessage("We couldn't verify it's really you. Please retake your selfie with good lighting, facing the camera directly.");
        } catch (livenessError) {
          console.error(`[KYC-TRACE] startLiveness retry refresh failed @ ${Date.now()}:`, livenessError);
          setStep("error");
          setMessage(livenessError instanceof Error ? livenessError.message : "Could not restart the liveness check. Please try again.");
        }
        return;
      }

      console.log(`[KYC-TRACE] uploadIdentityVerificationImage (selfie) start @ ${Date.now()}`);
      const key = await uploadIdentityVerificationImage(selfie, sessionToken, "VERIFICATION_IMAGE");
      console.log(`[KYC-TRACE] uploadIdentityVerificationImage (selfie) success @ ${Date.now()}`, { key });
      setSelfieKey(key);

      setStep("front");
      setMessage("Take a clear photo of the front of your ID.");
    } catch (error) {
      console.error(`[KYC-TRACE] confirmSelfie catch block triggered @ ${Date.now()}:`, error);
      setStep("error");
      setMessage(error instanceof Error ? error.message : "Liveness submission failed.");
    }
  };
  */

  const handleLivenessComplete = async () => {
    console.log(`[KYC-TRACE] FaceLivenessDetectorCore onAnalysisComplete entry @ ${Date.now()}`, { sessionToken, livenessId });
    addTrace("FaceLivenessDetectorCore onAnalysisComplete entry");
    setStep("livenessSubmitting");
    setMessage("Confirming your liveness…");
    try {
      console.log(`[KYC-TRACE] submitLiveness start @ ${Date.now()}`, { sessionToken, livenessId });
      addTrace("submitLiveness start");
      const result = await submitLiveness(sessionToken, livenessId);
      console.log(`[KYC-TRACE] submitLiveness success @ ${Date.now()}`, result);
      addTrace("submitLiveness success");
      const isLive = (result as { live?: boolean })?.live;

      if (isLive === false) {
        console.warn(`[KYC-TRACE] liveness check returned live: false @ ${Date.now()}`);
        addTrace("liveness check returned live: false");
        setErrorDetails({
          endpoint: "submitLiveness (live: false)",
          rawMessage: "Liveness check failed (live: false)",
        });
        try {
          console.log(`[KYC-TRACE] startLiveness start (retry refresh) @ ${Date.now()}`);
          addTrace("startLiveness start (retry refresh)");
          const livenessRes = await startLiveness(sessionToken);
          console.log(`[KYC-TRACE] startLiveness success (retry refresh) @ ${Date.now()}`, livenessRes);
          addTrace("startLiveness success (retry refresh)");
          const data = extractLivenessData(livenessRes);

          setLivenessId(data.id);
          setLivenessRegion(data.region);
          setLivenessCredentials(data.credentials);
          setStep("selfie");
          setMessage("We couldn't verify it's really you. Please retake your liveness check with good lighting.");
        } catch (livenessError) {
          console.error(`[KYC-TRACE] startLiveness retry refresh failed @ ${Date.now()}:`, livenessError);
          addTrace(`startLiveness retry refresh failed: ${livenessError instanceof Error ? livenessError.message : String(livenessError)}`);
          setErrorDetails({
            endpoint: "startLiveness (retry refresh)",
            status: (livenessError as { status?: number })?.status,
            rawMessage: livenessError instanceof Error ? livenessError.message : String(livenessError),
          });
          setStep("error");
          setMessage(livenessError instanceof Error ? livenessError.message : "Could not restart the liveness check. Please try again.");
        }
        return;
      }

      console.log(`[KYC-TRACE] Liveness passed! Proceeding directly to document capture @ ${Date.now()}`);
      addTrace("Liveness passed! Proceeding to document capture");
      setStep("front");
      setMessage("Take a clear photo of the front of your ID.");
    } catch (error) {
      console.error(`[KYC-TRACE] handleLivenessComplete catch block triggered @ ${Date.now()}:`, error);
      addTrace(`handleLivenessComplete catch: ${error instanceof Error ? error.message : String(error)}`);
      setErrorDetails({
        endpoint: "submitLiveness",
        status: (error as { status?: number })?.status,
        rawMessage: error instanceof Error ? error.message : String(error),
      });
      setStep("error");
      setMessage(error instanceof Error ? error.message : "Liveness submission failed.");
    }
  };

  const handleLivenessError = async (livenessError: { state: string; error: Error }) => {
    console.error(`[KYC-TRACE] FaceLivenessDetectorCore onError @ ${Date.now()}:`, livenessError);
    addTrace(`FaceLivenessDetectorCore onError: ${livenessError.state} - ${livenessError.error?.message || "Error"}`);
    setErrorDetails({
      endpoint: `handleLivenessError: ${livenessError.state}`,
      status: (livenessError.error as { status?: number })?.status,
      rawMessage: livenessError.error?.message || String(livenessError.error || livenessError),
    });

    let userMessage: string;
    switch (livenessError.state) {
      case "TIMEOUT":
      case "FRESHNESS_TIMEOUT":
        userMessage = "The liveness check timed out. Please try again.";
        break;
      case "CONNECTION_TIMEOUT":
        userMessage = "Could not connect to the verification service. Check your connection and try again.";
        break;
      case "RUNTIME_ERROR":
      case "SERVER_ERROR":
        userMessage = "Something went wrong during the check. Please try again.";
        break;
      case "FACE_DISTANCE_ERROR":
        userMessage = "Please position your face at arm's length from the screen.";
        break;
      case "CAMERA_ACCESS_ERROR":
        userMessage = "Camera access is required. Enable it in your browser settings and try again.";
        break;
      case "MOBILE_LANDSCAPE_ERROR":
        userMessage = "Please hold your phone in portrait mode.";
        break;
      default:
        userMessage = livenessError.error?.message || "The liveness check failed. Please try again.";
    }

    if (sessionToken) {
      try {
        console.log(`[KYC-TRACE] startLiveness start (error refresh) @ ${Date.now()}`);
        addTrace("startLiveness start (error refresh)");
        const livenessRes = await startLiveness(sessionToken);
        const data = extractLivenessData(livenessRes);
        setLivenessId(data.id);
        setLivenessRegion(data.region);
        setLivenessCredentials(data.credentials);
        console.log(`[KYC-TRACE] Fresh liveness session pre-fetched for retry @ ${Date.now()}`);
        addTrace("Fresh liveness session pre-fetched for retry");
      } catch (refreshError) {
        console.error(`[KYC-TRACE] Failed to pre-fetch fresh session @ ${Date.now()}:`, refreshError);
        addTrace(`Failed to pre-fetch fresh session: ${refreshError instanceof Error ? refreshError.message : String(refreshError)}`);
      }
    }
    setStep("error");
    setMessage(userMessage);
  };

  const handleLivenessCancel = () => {
    console.log(`[KYC-TRACE] FaceLivenessDetectorCore onUserCancel @ ${Date.now()}`);
    addTrace("FaceLivenessDetectorCore onUserCancel");
    setErrorDetails({
      endpoint: "handleLivenessCancel",
      rawMessage: "User cancelled liveness check",
    });
    setStep("error");
    setMessage("Liveness check was cancelled. Please try again when ready.");
  };

  const uploadDocuments = async () => {
    if (!sessionToken || !front || !back) return;
    setStep("uploading");
    setMessage("Uploading your ID photos securely…");
    try {
      setFrontUpload("uploading");
      const frontKey = await uploadIdentityVerificationImage(front, sessionToken, "IDENTITY_DOCUMENT");
      setFrontUpload("uploaded");
      setBackUpload("uploading");
      const backKey = await uploadIdentityVerificationImage(back, sessionToken, "IDENTITY_DOCUMENT");
      setBackUpload("uploaded");
      setStep("verifying");
      setMessage("Verifying your documents…");

      console.log(`[KYC-TRACE] submitVerificationDocuments start @ ${Date.now()}`, { sessionToken, frontKey, backKey });
      addTrace("submitVerificationDocuments start");
      // Note: selfie_object_key is omitted (undefined) as backend now uses AWS Face Liveness session for Face Match
      const result = await submitVerificationDocuments(sessionToken, frontKey, backKey, undefined);
      console.log(`[KYC-TRACE] submitVerificationDocuments success @ ${Date.now()}`, result);
      addTrace(`submitVerificationDocuments success: decision=${result?.decision || "unknown"}`);

      const decision = result?.decision;
      if (decision === "approved") {
        setStep("success");
        setMessage(result.message ?? "Registration complete. Welcome to Sahely!");
      } else if (decision === "manual_review") {
        setStep("in_review");
        setMessage(result.message ?? "Your identity is under review. We'll notify you shortly.");
      } else if (decision === "rejected") {
        setStep("error");
        setErrorDetails({
          endpoint: "submitVerificationDocuments",
          rawMessage: `Decision: rejected (${result.reason || "unknown reason"})`,
        });
        setMessage(result.message ?? "Identity verification was rejected. Please try again.");
      } else if (decision === "retry_upload") {
        setStep("front");
        setFrontUpload("idle");
        setBackUpload("idle");
        setRetryDocument("front");
        setMessage(result.message ?? "Image unclear — please upload clearer photos of your ID.");
      } else {
        setStep("success");
        setMessage(result?.message ?? "Verification submitted!");
      }
    } catch (error) {
      console.error(`[KYC-TRACE] submitVerificationDocuments error @ ${Date.now()}:`, error);
      addTrace(`submitVerificationDocuments error: ${error instanceof Error ? error.message : String(error)}`);
      setErrorDetails({
        endpoint: "submitVerificationDocuments",
        status: (error as { status?: number })?.status,
        rawMessage: error instanceof Error ? error.message : String(error),
      });
      setFrontUpload((value) => (value === "uploading" ? "error" : value));
      setBackUpload((value) => (value === "uploading" ? "error" : value));
      setStep("error");
      setMessage(error instanceof Error ? error.message : "Upload failed. Your photos are still saved — please try again.");
    }
  };

  const retry = async () => {
    if (!sessionToken) return window.location.reload();
    if (front && back) return void uploadDocuments();
    if (!front) {
      try {
        console.log(`[KYC-TRACE] startLiveness start (retry button) @ ${Date.now()}`);
        addTrace("startLiveness start (retry button)");
        const livenessRes = await startLiveness(sessionToken);
        console.log(`[KYC-TRACE] startLiveness success (retry button) @ ${Date.now()}`, livenessRes);
        addTrace("startLiveness success (retry button)");
        const data = extractLivenessData(livenessRes);

        setLivenessId(data.id);
        setLivenessRegion(data.region);
        setLivenessCredentials(data.credentials);
        setStep("selfie");
        setMessage("Center your face in the frame and follow the instructions.");
      } catch (error) {
        addTrace(`retry startLiveness error: ${error instanceof Error ? error.message : String(error)}`);
        setErrorDetails({
          endpoint: "retry / startLiveness",
          status: (error as { status?: number })?.status,
          rawMessage: error instanceof Error ? error.message : String(error),
        });
        setStep("error");
        setMessage(error instanceof Error ? error.message : "Could not restart the liveness check.");
      }
      return;
    }
    setStep(retryDocument);
    setMessage(retryDocument === "front" ? "Take a clear photo of the front of your ID." : "Now take a photo of the back of your ID.");
  };

  if (step === "connecting") return <MobileShell point="selfie" title="Connecting securely" subtitle="We’re preparing your private verification session."><Loading message={message} /></MobileShell>;
  if (step === "error") {
    return (
      <MobileShell point={retryDocument} title="We need your attention" subtitle="Your verification session is still secure.">
        <ErrorState message={message} onRetry={retry} />
        {/* TEMP DEBUG — remove after KYC session bug confirmed fixed */}
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-left font-mono text-xs text-red-900">
          <p className="font-bold uppercase tracking-wider text-red-700">Debug Information</p>
          {errorDetails && (
            <div className="mt-2 space-y-1 border-b border-red-200 pb-2 text-[11px]">
              {errorDetails.endpoint && <p><strong>Failing Endpoint / Event:</strong> {errorDetails.endpoint}</p>}
              {errorDetails.status !== undefined && <p><strong>HTTP Status Code:</strong> {errorDetails.status}</p>}
              {errorDetails.rawMessage && <p className="break-words"><strong>Raw Error:</strong> {errorDetails.rawMessage}</p>}
            </div>
          )}
          <p className="mt-2 font-semibold text-red-800">Trace Log ({traceLog.length} events):</p>
          <div className="mt-1 max-h-48 overflow-y-auto rounded bg-white/80 p-2 text-[10px] leading-relaxed text-red-950 space-y-1">
            {traceLog.length === 0 ? (
              <p className="italic text-gray-500">No trace logs recorded.</p>
            ) : (
              traceLog.map((log, index) => (
                <div key={index} className="break-words border-b border-gray-100 pb-0.5 last:border-0">{log}</div>
              ))
            )}
          </div>
        </div>
      </MobileShell>
    );
  }
  if (["livenessSubmitting", "uploading", "verifying"].includes(step)) return <MobileShell point={step === "livenessSubmitting" ? "selfie" : "submitting"} title={step === "verifying" ? "Verifying your documents" : "Keeping things secure"} subtitle={step === "verifying" ? "This usually takes a few seconds." : "Please keep this page open."}><Loading message={message} uploads={step === "uploading" ? [frontUpload, backUpload] : undefined} /></MobileShell>;
  if (step === "in_review") return <MobileShell point="done" title="Under manual review" subtitle="We’re reviewing your document photos manually."><div className="py-12 text-center"><ShieldCheck className="mx-auto h-16 w-16" style={{ color: colors.accent }} /><p className="mt-6 text-sm" style={{ color: colors.text.secondary }}>{message}</p></div></MobileShell>;
  if (step === "success") return <MobileShell point="done" title="Verification submitted!" subtitle="Your desktop will update automatically."><div className="py-12 text-center"><CheckCircle2 className="mx-auto h-16 w-16" style={{ color: colors.success }} /><p className="mt-6 text-sm" style={{ color: colors.text.secondary }}>You can close this page.</p></div></MobileShell>;
  
  if (step === "selfie") {
    if (!livenessId || !livenessRegion || !livenessCredentials) {
      return (
        <MobileShell point="selfie" title="Connecting securely" subtitle="Preparing your private verification session…">
          <Loading message={message} />
        </MobileShell>
      );
    }
    return (
      <MobileShell point="selfie" title="Let’s verify it’s really you" subtitle="Follow the on-screen instructions. Keep your face centered and well lit.">
        <div className="mt-7 overflow-hidden rounded-2xl">
          <FaceLivenessDetectorCore
            sessionId={livenessId}
            region={livenessRegion}
            config={{
              credentialProvider: async () => ({
                accessKeyId: livenessCredentials.accessKeyId,
                secretAccessKey: livenessCredentials.secretAccessKey,
                sessionToken: livenessCredentials.sessionToken,
                expiration: new Date(livenessCredentials.expiration),
              }),
            }}
            onAnalysisComplete={handleLivenessComplete}
            onError={handleLivenessError}
            onUserCancel={handleLivenessCancel}
          />
        </div>
      </MobileShell>
    );
  }

  /*
  // TODO: dead code — selfie now handled entirely by AWS Face Liveness Session, no separate upload needed (confirmed with backend)
  if (step === "selfiePreview") return <PreviewScreen point="selfie" photo={selfie} title="Is your face clear?" text="Make sure your face is centered and well lit." onRetake={() => setStep("selfie")} onUse={() => void confirmSelfie()} />;
  */

  if (step === "front") return <CaptureScreen point="front" title="Front of your ID" text={message} facing="environment" guide="id" onBack={() => setStep("selfie")} onCapture={(blob) => { setFront(blob); setStep("frontPreview"); }} />;
  if (step === "frontPreview") return <PreviewScreen point="front" photo={front} title="Is every detail visible?" text="Check that all four corners and text are clear." onRetake={() => setStep("front")} onUse={() => { setRetryDocument("back"); setStep("back"); setMessage("Now take a photo of the back of your ID."); }} />;
  if (step === "back") return <CaptureScreen point="back" title="Back of your ID" text={message} facing="environment" guide="id" onBack={() => setStep("frontPreview")} onCapture={(blob) => { setBack(blob); setStep("backPreview"); }} />;
  return <PreviewScreen point="back" photo={back} title="Ready to submit?" text="We’ll securely upload both sides of your ID." onRetake={() => setStep("back")} onUse={() => void uploadDocuments()} />;
}


function CaptureScreen({ point, title, text, facing, guide, onCapture, onBack }: { point: "selfie" | "front" | "back"; title: string; text: string; facing: "user" | "environment"; guide: "face" | "id"; onCapture: (blob: Blob) => void; onBack?: () => void }) { return <MobileShell point={point} title={title} subtitle={text}><CameraView facing={facing} guide={guide} onCapture={onCapture} onBack={onBack} /><div className="mt-6 grid grid-cols-3 gap-2"><Tip icon={<Sun className="h-4 w-4" />} text="Good lighting" /><Tip icon={<AlertCircle className="h-4 w-4" />} text="Avoid glare" /><Tip icon={<Check className="h-4 w-4" />} text="All corners visible" /></div></MobileShell>; }
function CameraView({ facing, guide, onCapture, onBack }: { facing: "user" | "environment"; guide: "face" | "id"; onCapture: (blob: Blob) => void; onBack?: () => void }) { const video = useRef<HTMLVideoElement>(null); const [ready, setReady] = useState(false); const [error, setError] = useState(""); useEffect(() => { let stream: MediaStream | undefined; navigator.mediaDevices?.getUserMedia({ video: { facingMode: { ideal: facing } }, audio: false }).then((next) => { stream = next; if (video.current) video.current.srcObject = next; setReady(true); }).catch(() => setError("Camera access is off. Enable it in your browser settings, then try again.")); return () => stream?.getTracks().forEach((track) => track.stop()); }, [facing]); const capture = () => { const source = video.current; if (!source) return; const canvas = document.createElement("canvas"); canvas.width = source.videoWidth; canvas.height = source.videoHeight; const context = canvas.getContext("2d"); if (!context) return; context.drawImage(source, 0, 0); canvas.toBlob((blob) => blob && onCapture(blob), "image/jpeg", 0.92); }; return <div className="mt-7"><div className="relative overflow-hidden" style={{ backgroundColor: colors.primary, borderRadius: radius.xl, aspectRatio: guide === "face" ? "3 / 4" : "4 / 3" }}><video ref={video} autoPlay muted playsInline className="h-full w-full object-cover" />{guide === "face" ? <div className="absolute left-1/2 top-1/2 h-[68%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2" style={{ borderColor: colors.accent, boxShadow: `0 0 0 999px ${colors.overlay.light}` }} /> : <div className="absolute left-1/2 top-1/2 w-[84%] -translate-x-1/2 -translate-y-1/2 border-2" style={{ aspectRatio: "1.586 / 1", borderColor: colors.accent, boxShadow: `0 0 0 999px ${colors.overlay.light}` }} />}{!ready && !error && <Loader2 className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-spin" style={{ color: colors.accent }} />}</div>{error ? <div className="mt-4 rounded-xl p-4" style={{ backgroundColor: colors.accentTint.soft }}><p className="text-sm" style={{ color: colors.text.secondary }}>{error}</p><button className="secondary-button mt-3" onClick={() => window.location.reload()}>Try camera again</button></div> : <div className="flex items-center justify-between pt-7"><button onClick={onBack} aria-label="Back" className="h-12 w-12" style={{ color: colors.text.secondary, visibility: onBack ? "visible" : "hidden" }}><ChevronLeft /></button><button onClick={capture} disabled={!ready} aria-label="Capture photo" className="flex h-20 w-20 items-center justify-center rounded-full border-[6px] disabled:opacity-50" style={{ backgroundColor: colors.accent, borderColor: colors.surface, boxShadow: shadows.button }}><Camera className="h-7 w-7" style={{ color: colors.primary }} /></button><span className="w-12" /></div>}</div>; }
function PreviewScreen({ point, photo, title, text, onRetake, onUse }: { point: "selfie" | "front" | "back"; photo?: Blob; title: string; text: string; onRetake: () => void; onUse: () => void }) { const [url] = useState(() => photo ? URL.createObjectURL(photo) : ""); return <MobileShell point={point} title={title} subtitle={text}><div className="mt-7 overflow-hidden" style={{ borderRadius: radius.xl, backgroundColor: colors.primary }}><img src={url} alt="Captured verification photo" className="w-full object-cover" /></div><div className="mt-6 flex gap-3"><button className="secondary-button flex-1" onClick={onRetake}>Retake</button><button className="primary-button flex-1" onClick={onUse}>Use this photo <Check className="h-4 w-4" /></button></div></MobileShell>; }
function Loading({ message, uploads }: { message: string; uploads?: UploadState[] }) { return <div className="py-12 text-center"><Loader2 className="mx-auto h-11 w-11 animate-spin" style={{ color: colors.accent }} /><p className="mt-5 text-sm" style={{ color: colors.text.secondary }}>{message}</p>{uploads && <div className="mt-7 space-y-3 text-left">{uploads.map((state, index) => <div key={index} className="flex items-center justify-between rounded-xl px-4 py-3" style={{ backgroundColor: colors.primaryTint.soft }}><span className="text-sm" style={{ color: colors.text.primary }}>ID {index === 0 ? "front" : "back"}</span>{state === "uploaded" ? <CheckCircle2 className="h-5 w-5" style={{ color: colors.success }} /> : <Loader2 className="h-5 w-5 animate-spin" style={{ color: colors.accent }} />}</div>)}</div>}</div>; }
function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) { return <div className="py-12 text-center"><AlertCircle className="mx-auto h-14 w-14" style={{ color: colors.error }} /><p className="mt-5 text-sm" style={{ color: colors.text.secondary }}>{message}</p><button className="primary-button mt-7" onClick={onRetry}><RefreshCw className="h-4 w-4" /> Try again</button></div>; }
function Tip({ icon, text }: { icon: React.ReactNode; text: string }) { return <div className="flex flex-col items-center gap-1 text-center text-xs" style={{ color: colors.text.secondary }}><span style={{ color: colors.accent }}>{icon}</span>{text}</div>; }
function Notice({ message, error }: { message: string; error: boolean }) { return <div className="flex items-start gap-3 text-center"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: error ? colors.error : colors.accent }} /><p className="text-sm" style={{ color: colors.text.secondary }}>{message}</p></div>; }
function MobileShell({ point, title, subtitle, children }: { point: FlowPoint; title: string; subtitle: string; children: React.ReactNode }) { return <main className="min-h-[100dvh] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]" style={{ backgroundColor: colors.background, fontFamily: fonts.sans }}><section className="mx-auto flex min-h-[calc(100dvh-3rem)] max-w-md flex-col"><Steps point={point} /><div className="pt-8"><p className="text-center text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: colors.accent }}>Sahely secure verification</p><h1 className="mt-3 text-center text-[28px] font-semibold leading-tight" style={{ color: colors.text.primary, fontFamily: fonts.serif }}>{title}</h1><p className="mx-auto mt-3 max-w-sm text-center text-sm leading-6" style={{ color: colors.text.secondary }}>{subtitle}</p></div><div className="mt-auto pt-7">{children}</div></section></main>; }
function DesktopShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) { return <main className="min-h-screen px-4 py-12" style={{ backgroundColor: colors.background, fontFamily: fonts.sans }}><section className="mx-auto max-w-md"><p className="text-center text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: colors.accent }}>Sahely secure verification</p><h1 className="mt-3 text-center text-3xl font-semibold" style={{ color: colors.text.primary, fontFamily: fonts.serif }}>{title}</h1><p className="mt-3 text-center text-sm leading-6" style={{ color: colors.text.secondary }}>{subtitle}</p><div className="mt-8 rounded-2xl bg-white" style={{ boxShadow: shadows.card }}>{children}</div></section></main>; }
function Steps({ point }: { point: FlowPoint }) { const steps: FlowPoint[] = ["selfie", "front", "back", "submitting", "done"]; const active = steps.indexOf(point); return <div className="flex gap-2 px-2">{steps.map((step, index) => <span key={step} className="h-1 flex-1 rounded-full" style={{ backgroundColor: index <= active ? colors.accent : colors.primaryTint.medium }} />)}</div>; }

"use client";

import { Suspense, useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ScanFace,
  FileCheck2,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
  UploadCloud,
  Camera,
  Loader2,
} from "lucide-react";
import { colors, fonts, radius, shadows } from "@/src/lib/tokens";
import { uploadFile } from "@/src/lib/api/uploads";
import { submitIdentityStep5, skipIdentityStep5, skipCardStep6, completeRegistration } from "@/src/lib/api/registration";
import { ApiError } from "@/src/lib/api/client";
import { getSessionId, saveRegistrationDraft } from "@/src/lib/registration-store";
import sahelyLogoPng from "@/public/images/Sahely-Logo-Png 6.png";
import VerificationFlow from "./VerificationFlow";

function SahelyLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="38" cy="6" r="4" fill={colors.accent} />
      <path
        d="M2 20 L16 4 L30 20"
        stroke={colors.primary}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M2 30 C7 26, 12 34, 17 30 C22 26, 27 34, 32 30 C37 26, 42 34, 46 30"
        stroke={colors.primary}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

type UploadSlot = "idFront" | "idBack" | "faceScan";
type UploadMode = "file" | "photo";

function LegacyIdentityVerificationPage() {
  const router = useRouter();
  const [files, setFiles] = useState<Record<UploadSlot, File | null>>({
    idFront: null,
    idBack: null,
    faceScan: null,
  });
  const [uploadMode, setUploadMode] = useState<UploadMode>("file");
  const [status, setStatus] = useState<"idle" | "submitting" | "skipping" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [faceScanPreviewUrl, setFaceScanPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!getSessionId()) {
      router.push("/ChooseRolePage");
    }
  }, [router]);

  useEffect(() => {
    if (!files.faceScan) {
      setFaceScanPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(files.faceScan);
    setFaceScanPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [files.faceScan]);

  const idDocsReady = Boolean(files.idFront && files.idBack);
  const allFilesSelected = Boolean(files.idFront && files.idBack && files.faceScan);

  function handleFileChange(slot: UploadSlot, file: File | null) {
    setFiles((prev) => ({ ...prev, [slot]: file }));
    setStatus("idle");
    setErrorMessage(null);
  }

  async function handleSubmit() {
    const sessionId = getSessionId();
    if (!sessionId) {
      router.push("/ChooseRolePage");
      return;
    }

    if (!files.idFront || !files.idBack || !files.faceScan) {
      setErrorMessage("Please upload the ID front, ID back, and a selfie first.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setErrorMessage(null);

    try {
      const [id_front_url, id_back_url, face_scan_url] = await Promise.all([
        uploadFile(files.idFront),
        uploadFile(files.idBack),
        uploadFile(files.faceScan),
      ]);

      const response = await submitIdentityStep5(sessionId, {
        id_front_url,
        id_back_url,
        face_scan_url,
      });

      saveRegistrationDraft({ ...response, identitySubmitted: true });

      await skipCardStep6(sessionId);
      const completeResponse = await completeRegistration(sessionId);
      saveRegistrationDraft({ ...completeResponse, registrationComplete: true });

      setStatus("success");
      router.push("/welcome");
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "An unexpected error occurred. Please try again.";
      setErrorMessage(message);
      setStatus("error");
    }
  }

  async function handleSkip() {
    const sessionId = getSessionId();
    if (!sessionId) {
      router.push("/ChooseRolePage");
      return;
    }

    setStatus("skipping");
    setErrorMessage(null);

    try {
      const response = await skipIdentityStep5(sessionId);
      saveRegistrationDraft({ ...response, identitySkipped: true });

      await skipCardStep6(sessionId);
      const completeResponse = await completeRegistration(sessionId);
      saveRegistrationDraft({ ...completeResponse, registrationComplete: true });

      router.push("/welcome");
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Couldn't skip this step. Please try again.";
      setErrorMessage(message);
      setStatus("error");
    }
  }

  const isBusy = status === "submitting" || status === "skipping";

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <header
        className="flex items-center justify-between px-6 md:px-12 py-3 md:py-4"
        style={{
          backgroundColor: colors.surface,
          borderBottom: `1px solid ${colors.primaryTint.soft}`,
        }}
      >
        <div className="flex items-center gap-2.5">
          <Image src={sahelyLogoPng} width={36} height={36} alt="Sahely logo" />
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ color: colors.primary, fontFamily: fonts.serif }}
          >
            Sahely
          </span>
        </div>
        <button
          className="flex items-center gap-1.5 text-sm transition-colors hover:opacity-70"
          style={{ color: colors.text.secondary }}
        >
          <HelpCircle className="w-4 h-4" />
          Support
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-16">
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-xs font-medium uppercase"
            style={{ color: colors.text.secondary, letterSpacing: "0.15em" }}
          >
            Step 5 of 5
          </span>
          <span
            className="text-xs font-medium uppercase"
            style={{ color: colors.accent, letterSpacing: "0.15em" }}
          >
            95% Complete
          </span>
        </div>

        <div
          className="h-1 rounded-full mb-10 md:mb-14 overflow-hidden"
          style={{ backgroundColor: colors.primaryTint.soft }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: "95%",
              backgroundColor: colors.accent,
              transition: "width 0.7s ease",
            }}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-start">
          {/* LEFT COLUMN — copy, explanation, trust */}
          <div>
            <Image src={sahelyLogoPng} width={44} height={44} alt="Sahely logo" className="mb-5" />

            <h1
              className="text-2xl sm:text-3xl md:text-[2.5rem] mb-3 leading-tight font-semibold"
              style={{ color: colors.text.primary, fontFamily: fonts.serif }}
            >
              Identity Verification
            </h1>

            <p className="mb-9 leading-relaxed text-[15px]" style={{ color: colors.text.secondary }}>
              Secure your access to luxury living. Our AI-driven verification takes only 5–15
              seconds to ensure a safe environment for all members.
            </p>

            <div className="space-y-6 mb-9">
              <InfoItem
                icon={<ScanFace className="w-5 h-5" style={{ color: colors.accent }} />}
                title="Liveness Check"
                description="Slowly follow the on-screen gold dot with your eyes while keeping your head still. This confirms a real-time presence."
              />
            </div>

            <div
              className="p-5 flex items-start gap-3"
              style={{ backgroundColor: colors.primary, borderRadius: radius.lg }}
            >
              <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: colors.accent }} />
              <div>
                <h3 className="font-medium mb-1" style={{ color: colors.text.inverse }}>
                  Financial Trust Protocol
                </h3>
                <p className="text-sm mb-3 leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>
                  A temporary hold of 1 EGP will be applied to the card in the next step for
                  verification, automatically released within 60 seconds.
                </p>
                <span
                  className="inline-block text-[10px] uppercase px-2.5 py-1"
                  style={{
                    color: colors.accent,
                    border: `1px solid ${colors.accentTint.border}`,
                    borderRadius: radius.full,
                    letterSpacing: "0.2em",
                  }}
                >
                  256-bit SSL Encrypted
                </span>
              </div>
            </div>

            {errorMessage && (
              <p className="text-xs mt-4" style={{ color: "#D14343" }}>
                {errorMessage}
              </p>
            )}
            {status === "success" && (
              <p className="text-xs mt-4" style={{ color: colors.accent }}>
                Submitted successfully ✓
              </p>
            )}
          </div>

          {/* RIGHT COLUMN — capture workflow */}
          <div>
            {/* Toggle: dark navy pill container, active tab is a light "pushed forward"
                pill with dark text, inactive tab sits flush with the dark container
                and shows light text — matches the Figma "Upload File / Take Photo" switch. */}
            <div
              className="inline-flex p-1 mb-6"
              style={{
                backgroundColor: colors.primary,
                borderRadius: radius.full,
                boxShadow: shadows.button,
              }}
            >
              <ModeButton
                active={uploadMode === "file"}
                onClick={() => setUploadMode("file")}
                icon={<UploadCloud className="w-4 h-4" />}
                label="Upload File"
              />
              <ModeButton
                active={uploadMode === "photo"}
                onClick={() => setUploadMode("photo")}
                icon={<Camera className="w-4 h-4" />}
                label="Take Photo"
              />
            </div>

            {!idDocsReady ? (
              <div
                className="p-5 md:p-6"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border.light}`,
                  borderRadius: radius.xl,
                  boxShadow: shadows.modal,
                }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <FileCheck2 className="w-5 h-5" style={{ color: colors.accent }} />
                  <h2 className="font-semibold text-base" style={{ color: colors.text.primary }}>
                    Upload your National ID, Passport, or Driving Licence
                  </h2>
                </div>
                <p className="text-sm mb-5" style={{ color: colors.text.secondary }}>
                  {uploadMode === "file"
                    ? "Upload a photo of your ID — JPG, PNG, or PDF, max 10MB."
                    : "Position your ID inside the frame and capture a clear photo."}
                </p>

                <div className="space-y-4">
                  {uploadMode === "file" ? (
                    <>
                      <DropZone
                        label="Tap to upload front"
                        file={files.idFront}
                        icon={<FileCheck2 className="w-5 h-5" style={{ color: colors.accent }} />}
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(file) => handleFileChange("idFront", file)}
                      />
                      <DropZone
                        label="Tap to upload back"
                        file={files.idBack}
                        icon={<FileCheck2 className="w-5 h-5" style={{ color: colors.accent }} />}
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(file) => handleFileChange("idBack", file)}
                      />
                    </>
                  ) : (
                    <>
                      <PhotoCaptureZone
                        label="Capture ID front"
                        file={files.idFront}
                        icon={<FileCheck2 className="w-5 h-5" style={{ color: colors.text.inverse }} />}
                        accept=".jpg,.jpeg,.png"
                        capturePreferred="environment"
                        onChange={(file) => handleFileChange("idFront", file)}
                      />
                      <PhotoCaptureZone
                        label="Capture ID back"
                        file={files.idBack}
                        icon={<FileCheck2 className="w-5 h-5" style={{ color: colors.text.inverse }} />}
                        accept=".jpg,.jpeg,.png"
                        capturePreferred="environment"
                        onChange={(file) => handleFileChange("idBack", file)}
                      />
                    </>
                  )}
                </div>
              </div>
            ) : !files.faceScan ? (
              <div
                className="p-5 md:p-6"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border.light}`,
                  borderRadius: radius.xl,
                  boxShadow: shadows.modal,
                }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <ScanFace className="w-5 h-5" style={{ color: colors.accent }} />
                  <h2 className="font-semibold text-base" style={{ color: colors.text.primary }}>
                    Take a quick selfie
                  </h2>
                </div>
                <p className="text-sm mb-5" style={{ color: colors.text.secondary }}>
                  Center your face in the frame with good lighting for the liveness check.
                </p>

                {uploadMode === "file" ? (
                  <DropZone
                    label="Tap to upload selfie"
                    file={files.faceScan}
                    icon={<ScanFace className="w-5 h-5" style={{ color: colors.accent }} />}
                    accept=".jpg,.jpeg,.png"
                    tall
                    onChange={(file) => handleFileChange("faceScan", file)}
                  />
                ) : (
                  <PhotoCaptureZone
                    label="Capture selfie"
                    file={files.faceScan}
                    icon={<ScanFace className="w-5 h-5" style={{ color: colors.text.inverse }} />}
                    accept=".jpg,.jpeg,.png"
                    capturePreferred="user"
                    tall
                    onChange={(file) => handleFileChange("faceScan", file)}
                  />
                )}
              </div>
            ) : (
              <FaceScanCard
                previewUrl={faceScanPreviewUrl}
                status={status}
                errorMessage={errorMessage}
                allFilesSelected={allFilesSelected}
                onContinue={handleSubmit}
                onRetake={() => handleFileChange("faceScan", null)}
              />
            )}

            {idDocsReady && (
              <button
                onClick={handleSkip}
                disabled={isBusy}
                className="w-full mt-4 py-2.5 text-xs font-medium transition-all hover:opacity-70 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                style={{ color: colors.text.secondary }}
              >
                {status === "skipping" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Skipping...
                  </>
                ) : (
                  "Skip for now"
                )}
              </button>
            )}
          </div>
        </div>
      </main>

      <style>{`
        @keyframes scanLine {
          0%, 100% { top: 15%; opacity: 0; }
          10% { opacity: 1; }
          50% { top: 80%; opacity: 1; }
          90% { opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
}

function InfoItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div
        className="w-10 h-10 flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: colors.primary, borderRadius: radius.sm }}
      >
        {icon}
      </div>
      <div>
        <h3 className="font-medium mb-1" style={{ color: colors.text.primary }}>
          {title}
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: colors.text.secondary }}>
          {description}
        </p>
      </div>
    </div>
  );
}

/**
 * Toggle pill button.
 * ACTIVE  -> light "surface" background pushed forward, dark primary text/icon
 *            (this is the tab that reads as "selected" against the dark rail).
 * INACTIVE -> transparent (shows the dark rail underneath), light/inverse text.
 * This matches the Figma switch where "Upload File" sits on a white pill inside
 * a dark navy rail, and "Take Photo" sits flush in the dark rail with white text.
 */
function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 text-sm font-medium px-5 py-2.5 transition-all"
      style={{
        backgroundColor: active ? colors.surface : "transparent",
        color: active ? colors.primary : colors.text.inverse,
        borderRadius: radius.full,
      }}
    >
      {icon}
      {label}
    </button>
  );
}

/**
 * "Upload File" design — plain dashed drop-zone (matches the first mock).
 * Always uses a normal file input (no camera capture attribute).
 */
function DropZone({
  label,
  hint = "or drag & drop your file here",
  file,
  icon,
  accept,
  tall = false,
  onChange,
}: {
  label: string;
  hint?: string;
  file: File | null;
  icon: React.ReactNode;
  accept: string;
  tall?: boolean;
  onChange: (file: File | null) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) onChange(dropped);
      }}
      className="flex flex-col items-center justify-center text-center cursor-pointer transition-all"
      style={{
        border: `1.5px dashed ${isDragging ? colors.accent : colors.border.light}`,
        borderRadius: radius.lg,
        backgroundColor: isDragging ? colors.accentTint.soft : "transparent",
        padding: tall ? "3.5rem 1.5rem" : "2.25rem 1.5rem",
      }}
    >
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center mb-3"
        style={{ backgroundColor: colors.accentTint.soft }}
      >
        {icon}
      </div>
      <p className="font-semibold text-sm mb-1" style={{ color: colors.text.primary }}>
        {file ? file.name : label}
      </p>
      <p className="text-xs" style={{ color: colors.text.secondary }}>
        {file ? "tap to change file" : hint}
      </p>
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}

/**
 * "Take Photo" design — dark camera-style frame with corner brackets
 * (matches the second mock / the FaceScanCard aesthetic). Opens the
 * device camera directly via the `capture` attribute and shows a live
 * preview of the captured shot once one is taken.
 */
function PhotoCaptureZone({
  label,
  file,
  icon,
  accept,
  capturePreferred = "environment",
  tall = false,
  onChange,
}: {
  label: string;
  file: File | null;
  icon: React.ReactNode;
  accept: string;
  capturePreferred?: "user" | "environment";
  tall?: boolean;
  onChange: (file: File | null) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <label
      className="relative flex flex-col items-center justify-center text-center cursor-pointer overflow-hidden"
      style={{
        borderRadius: radius.lg,
        background: `linear-gradient(135deg, ${colors.primary} 0%, #2A3F5F 100%)`,
        minHeight: tall ? "18rem" : "11rem",
      }}
    >
      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt={label}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.85 }}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, ${colors.overlay.light} 0%, transparent 30%, transparent 70%, ${colors.overlay.medium} 100%)`,
        }}
      />

      {/* corner frame brackets */}
      <div className="absolute" style={{ inset: "1.25rem" }}>
        <span
          className="absolute top-0 left-0 w-6 h-6"
          style={{
            borderTop: `2.5px solid ${colors.accent}`,
            borderLeft: `2.5px solid ${colors.accent}`,
            borderRadius: "2px 0 0 0",
          }}
        />
        <span
          className="absolute top-0 right-0 w-6 h-6"
          style={{
            borderTop: `2.5px solid ${colors.accent}`,
            borderRight: `2.5px solid ${colors.accent}`,
            borderRadius: "0 2px 0 0",
          }}
        />
        <span
          className="absolute bottom-0 left-0 w-6 h-6"
          style={{
            borderBottom: `2.5px solid ${colors.accent}`,
            borderLeft: `2.5px solid ${colors.accent}`,
            borderRadius: "0 0 0 2px",
          }}
        />
        <span
          className="absolute bottom-0 right-0 w-6 h-6"
          style={{
            borderBottom: `2.5px solid ${colors.accent}`,
            borderRight: `2.5px solid ${colors.accent}`,
            borderRadius: "0 0 2px 0",
          }}
        />
      </div>

      {!previewUrl ? (
        <div className="relative z-10 flex flex-col items-center">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center mb-3"
            style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
          >
            {icon}
          </div>
          <p className="font-semibold text-sm mb-1" style={{ color: colors.text.inverse }}>
            {label}
          </p>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.7)" }}>
            tap to open camera
          </p>
        </div>
      ) : (
        <div
          className="absolute bottom-3 left-3 flex items-center gap-2 text-xs font-medium px-3.5 py-2 z-10"
          style={{
            backgroundColor: "rgba(255,255,255,0.95)",
            color: colors.primary,
            borderRadius: radius.full,
          }}
        >
          <Camera className="w-3.5 h-3.5" style={{ color: colors.accent }} />
          tap to retake
        </div>
      )}

      <input
        type="file"
        accept={accept}
        capture={capturePreferred}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}

function FaceScanCard({
  previewUrl,
  status,
  errorMessage,
  allFilesSelected,
  onContinue,
  onRetake,
}: {
  previewUrl: string | null;
  status: "idle" | "submitting" | "skipping" | "success" | "error";
  errorMessage: string | null;
  allFilesSelected: boolean;
  onContinue: () => void;
  onRetake: () => void;
}) {
  const isBusy = status === "submitting" || status === "skipping";

  return (
    <div
      className="overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border.light}`,
        borderRadius: radius.xl,
        boxShadow: shadows.modal,
      }}
    >
      <div
        className="relative"
        style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, #2A3F5F 100%)` }}
      >
        <div className="relative w-full aspect-[4/3] sm:aspect-[4/5]">
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Selfie capture for identity verification"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ opacity: 0.85 }}
            />
          )}

          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${colors.overlay.light} 0%, transparent 30%, transparent 70%, ${colors.overlay.medium} 100%)`,
            }}
          />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative" style={{ width: "65%", height: "70%" }}>
              <span
                className="absolute top-0 left-0 w-7 h-7"
                style={{
                  borderTop: `2.5px solid ${colors.accent}`,
                  borderLeft: `2.5px solid ${colors.accent}`,
                  borderRadius: "2px 0 0 0",
                }}
              />
              <span
                className="absolute top-0 right-0 w-7 h-7"
                style={{
                  borderTop: `2.5px solid ${colors.accent}`,
                  borderRight: `2.5px solid ${colors.accent}`,
                  borderRadius: "0 2px 0 0",
                }}
              />
              <span
                className="absolute bottom-0 left-0 w-7 h-7"
                style={{
                  borderBottom: `2.5px solid ${colors.accent}`,
                  borderLeft: `2.5px solid ${colors.accent}`,
                  borderRadius: "0 0 0 2px",
                }}
              />
              <span
                className="absolute bottom-0 right-0 w-7 h-7"
                style={{
                  borderBottom: `2.5px solid ${colors.accent}`,
                  borderRight: `2.5px solid ${colors.accent}`,
                  borderRadius: "0 0 2px 0",
                }}
              />
              <div
                className="absolute left-0 right-0 h-0.5"
                style={{
                  background: `linear-gradient(90deg, transparent, ${colors.accent}, transparent)`,
                  animation: "scanLine 2.5s ease-in-out infinite",
                  top: "50%",
                }}
              />
            </div>
          </div>

          <div
            className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2 text-xs px-3.5 py-2"
            style={{
              color: colors.text.inverse,
              backgroundColor: "rgba(0,0,0,0.45)",
              backdropFilter: "blur(8px)",
              borderRadius: radius.full,
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors.accent, animation: "pulse 1.5s ease-in-out infinite" }}
            />
            AI Processing…
          </div>

          <div
            className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 flex items-center gap-2 text-xs font-medium px-3.5 py-2"
            style={{
              backgroundColor: "rgba(255,255,255,0.95)",
              color: colors.primary,
              backdropFilter: "blur(4px)",
              borderRadius: radius.full,
            }}
          >
            <ShieldCheck className="w-3.5 h-3.5" style={{ color: colors.accent }} />
            90% Match Authenticated
          </div>
        </div>
      </div>

      <div className="p-4 md:p-5">
        {errorMessage && (
          <p className="text-xs mb-2 text-center" style={{ color: "#D14343" }}>
            {errorMessage}
          </p>
        )}
        {status === "success" && (
          <p className="text-xs mb-2 text-center" style={{ color: colors.accent }}>
            Submitted successfully ✓
          </p>
        )}

        <button
          onClick={onContinue}
          disabled={!allFilesSelected || isBusy}
          className="w-full font-semibold py-3.5 flex items-center justify-center gap-2 text-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: colors.accent,
            color: colors.primary,
            borderRadius: radius.lg,
            boxShadow: shadows.button,
          }}
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Continue to Verification
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <button
          onClick={onRetake}
          disabled={isBusy}
          className="w-full mt-2.5 py-2.5 text-xs font-medium transition-all hover:opacity-70 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ color: colors.text.secondary }}
        >
          Retake selfie
        </button>

        <p
          className="text-center mt-3 uppercase"
          style={{ color: colors.text.secondary, fontSize: "10px", letterSpacing: "0.2em" }}
        >
          Encrypted Biometric Handshake Active
        </p>
      </div>
    </div>
  );
}

export default function IdentityVerificationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F5F0]" />}>
      <VerificationFlow />
    </Suspense>
  );
}

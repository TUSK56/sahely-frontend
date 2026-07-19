"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Unlock, CheckCircle } from "lucide-react";
import Button from "@/src/components/ui/Button";
import ChangePasswordHeader from "./components/ChangePasswordHeader";
import PasswordField from "./components/PasswordField";
import PasswordStrengthMeter from "./components/PasswordStrengthMeter";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Simple validation
    if (!currentPassword) {
      setErrorMessage("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    
    // Simulating API call like the renter version
    setTimeout(() => {
      setIsSubmitting(false);
      setToastMessage("Password updated successfully!");
      
      // Clear inputs
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Redirect back after a short delay
      setTimeout(() => {
        setToastMessage(null);
        router.push("/owner/profile");
      }, 1500);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#F4EBE1] premium-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .premium-dashboard { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      {/* Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1C2C40] text-white px-5 py-3 rounded-xl flex items-center gap-2.5 shadow-lg border border-[#EDEBE6]/10 font-medium tracking-wide animate-fade-in-up">
          <CheckCircle className="w-5 h-5 text-[#C5A572]" />
          <span className="font-bold text-[13px]">{toastMessage}</span>
        </div>
      )}

      <div className="w-full px-8 pb-12 pt-6">
        <ChangePasswordHeader onBack={() => router.push("/owner/profile")} />

        <div className="max-w-[480px] mx-auto flex flex-col items-center mt-12 bg-white rounded-[24px] p-8 border border-[#1B2A41]/5 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#1B2A41] flex items-center justify-center mb-4">
            <Unlock className="w-6 h-6 text-white" />
          </div>

          <h2 className="text-lg font-bold text-[#1B2A41] mb-1">Secure Your Account</h2>
          <p className="text-xs text-[#5E6470] text-center leading-relaxed mb-8">
            Use at least 8 characters with a mix of
            <br />
            letters, numbers &amp; symbols.
          </p>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
            <PasswordField
              id="current-password"
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
            />

            <PasswordField
              id="new-password"
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
            />

            <div>
              <PasswordField
                id="confirm-password"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>

            {errorMessage && (
              <p className="text-xs text-red-500 text-center font-medium mt-1">
                {errorMessage}
              </p>
            )}

            <Button type="submit" variant="dark" isLoading={isSubmitting} className="w-full mt-4 py-3.5 rounded-xl text-xs font-bold bg-[#1B2A41] hover:bg-[#243652] text-white transition-colors shadow-sm">
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

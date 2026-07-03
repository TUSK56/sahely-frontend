"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Unlock } from "lucide-react";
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => setIsSubmitting(false), 800);
  };

  return (
    <div className="min-h-screen bg-[#F4EBE1]">
      <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-10 max-w-full w-full mx-auto">
        <ChangePasswordHeader onBack={() => router.back()} />

        <div className="max-w-full mx-auto flex flex-col items-center mt-12">
          <div className="w-14 h-14 rounded-2xl bg-[#1B2A41] flex items-center justify-center mb-4">
            <Unlock className="w-6 h-6 text-white" />
          </div>

          <p className="text-sm text-[#5E6470] text-center leading-relaxed mb-9">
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

            <Button type="submit" variant="dark" isLoading={isSubmitting} className="w-full mt-4">
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

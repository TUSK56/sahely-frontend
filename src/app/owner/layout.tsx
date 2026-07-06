import { ProfileProvider } from "@/src/features/hooks/useProfile";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileProvider>
      {children}
    </ProfileProvider>
  );
}
import { ProfileProvider } from "@/src/features/hooks/useProfile";

export default function ConciergeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileProvider>
      {children}
    </ProfileProvider>
  );
}

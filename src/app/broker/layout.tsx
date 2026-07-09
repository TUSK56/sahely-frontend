import { ProfileProvider } from "@/src/features/hooks/useProfile";

export default function BrokerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileProvider>
      {children}
    </ProfileProvider>
  );
}

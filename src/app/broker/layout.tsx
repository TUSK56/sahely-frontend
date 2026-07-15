import { ProfileProvider } from "@/src/features/hooks/useProfile";
import BrokerRoleGuard from "./BrokerRoleGuard";

export default function BrokerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileProvider>
      <BrokerRoleGuard>{children}</BrokerRoleGuard>
    </ProfileProvider>
  );
}

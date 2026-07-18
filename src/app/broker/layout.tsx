import { ProfileProvider } from "@/src/features/hooks/useProfile";
import BrokerRoleGuard from "./BrokerRoleGuard";
import { CurrencyProvider } from "@/src/features/context/CurrencyContext";

export default function BrokerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileProvider>
      <CurrencyProvider><BrokerRoleGuard>{children}</BrokerRoleGuard></CurrencyProvider>
    </ProfileProvider>
  );
}

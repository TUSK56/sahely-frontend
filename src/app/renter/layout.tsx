import Sidebar from "@/src/components/layout/sidebar/sidebar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { CurrencyProvider } from "./profile/components/CurrencyContext";

export default function RenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileProvider>
      <CurrencyProvider>
        <Sidebar />
        <div className="min-h-screen pt-16 md:pt-0 md:ms-[260px]">{children}</div>
      </CurrencyProvider>
    </ProfileProvider>
  );
}

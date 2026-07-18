import Sidebar from "@/src/components/layout/OwnerSidebar/ownersidebar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { OwnerSearchProvider } from "@/src/features/context/OwnerSearchContext";
import { CurrencyProvider } from "@/src/features/context/CurrencyContext";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileProvider>
      <CurrencyProvider>
        <OwnerSearchProvider>
          <Sidebar />
          <div className="min-h-screen pt-16 md:pt-0 md:ms-[260px]">{children}</div>
        </OwnerSearchProvider>
      </CurrencyProvider>
    </ProfileProvider>
  );
}

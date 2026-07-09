import Sidebar from "@/src/components/layout/OwnerSidebar/ownersidebar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileProvider>
      <Sidebar />
      <div className="min-h-screen pt-16 md:pt-0 md:ml-[260px]">{children}</div>
    </ProfileProvider>
  );
}
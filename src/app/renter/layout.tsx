import Sidebar from "@/src/components/layout/sidebar/sidebar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";

export default function RenterLayout({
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

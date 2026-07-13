import Sidebar from "@/src/components/layout/sidebar/sidebar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { ReferPropertyHeader } from "./components/ReferPropertyHeader";
import { ReferPropertyForm } from "./components/ReferPropertyForm";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";

export default function BrokerReferPage() {
  return (
    <ProfileProvider>
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <Sidebar />

        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
          <BrokerSidebar />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-8 sm:pt-12 max-w-full w-full">
            <div className="mx-auto w-full max-w-full">
              <ReferPropertyHeader />
              <ReferPropertyForm />
            </div>
          </div>
        </main>
      </div>
    </ProfileProvider>
  );
}

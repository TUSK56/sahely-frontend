import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";
import RenterSearchFiltersPage from "@/src/app/renter/search/filters/page";
import { RoleBasePathProvider } from "@/src/features/context/RoleBasePathContext";

export default function Page() {
  return (
    <div className="min-h-screen flex">
      <BrokerSidebar />
      <div className="flex-1 flex flex-col min-w-0 md:ml-[260px] pt-16 md:pt-0">
        <RoleBasePathProvider basePath="/broker" supportPath="/broker/support">
          <RenterSearchFiltersPage />
        </RoleBasePathProvider>
      </div>
    </div>
  );
}

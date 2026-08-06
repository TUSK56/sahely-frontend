import RenterEditBioPage from "@/src/app/renter/profile/editbio/page";
import { RoleBasePathProvider } from "@/src/features/context/RoleBasePathContext";

export default function Page() {
  return (
    <RoleBasePathProvider basePath="/owner" supportPath="/owner/support">
      <RenterEditBioPage />
    </RoleBasePathProvider>
  );
}

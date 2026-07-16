import { RoleBasePathProvider } from "@/src/features/context/RoleBasePathContext";

export default function OwnerStayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleBasePathProvider basePath="/owner/stay" supportPath="/owner/support">
      {children}
    </RoleBasePathProvider>
  );
}

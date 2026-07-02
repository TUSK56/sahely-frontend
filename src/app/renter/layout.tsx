import Sidebar from "@/src/components/layout/sidebar/sidebar";

export default function RenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Sidebar />
     <div className="ml-[260px] min-h-screen">{children}</div>
    </>
  );
}

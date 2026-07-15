import { redirect } from "next/navigation";

export default function ReferredPropertyDetailPage() {
  // The supplied broker API exposes the portfolio collection but no property-detail endpoint.
  redirect("/broker/referred");
}

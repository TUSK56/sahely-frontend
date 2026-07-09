import type { BrokerPortfolioSummary } from "@/src/types/broker";

export const MOCK_PORTFOLIO_SUMMARY: BrokerPortfolioSummary = {
  commissionEarned: 312400,
  currency: "EGP",
  seasonLabel: "Commission earned · this season",
  stats: [
    { status: "live", label: "Live", count: 51 },
    { status: "pending", label: "Pending", count: 2 },
    { status: "issue", label: "Issue", count: 1 },
    { status: "cancelled", label: "Cancelled", count: 1 },
  ],
  topEarners: [
    {
      id: "azure-beach-villa",
      title: "Azure Beach Villa",
      ownerName: "Layla M.",
      image: "/images/villa1.jpg",
      status: "live",
      bookings: 24,
      commission: 41200,
      currency: "EGP",
    },
    {
      id: "lagoon-retreat",
      title: "Lagoon Retreat",
      ownerName: "Sara A.",
      image: "/images/villa2.jpg",
      status: "live",
      bookings: 18,
      commission: 33600,
      currency: "EGP",
    },
    {
      id: "golden-dunes-top",
      title: "Golden Dunes",
      ownerName: "Tarek S.",
      image: "/images/villa3.jpg",
      status: "pending",
    },
  ],
  notLive: [
    {
      id: "golden-dunes",
      title: "Golden Dunes",
      ownerName: "Tarek S.",
      image: "/images/villa3.jpg",
      status: "pending",
      statusNote: "under review",
    },
    {
      id: "marina-loft",
      title: "Marina Loft",
      ownerName: "Tarek S.",
      image: "/images/villa4.jpg",
      status: "issue",
      statusNote: "needs better photos",
    },
    {
      id: "palm-chalet",
      title: "Palm Chalet",
      ownerName: "",
      image: "/images/villa5.jpg",
      status: "cancelled",
      statusNote: "withdrawn listing",
    },
  ],
};

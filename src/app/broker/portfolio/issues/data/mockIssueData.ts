import type { BrokerIssueDetail } from "./types";

export const MOCK_BROKER_ISSUES: BrokerIssueDetail[] = [
  {
    id: "marina-loft",
    title: "Marina Loft",
    image: "/images/villa4.jpg",
    propertyType: "Apartment",
    location: "Marina",
    referralCode: "via KARIM-4821",
    ownerName: "Tarek S.",
    issueTitle: "Needs better photos",
    flaggedBy: "Flagged by review team",
    flaggedDate: "Jun 17",
    checklist: [
      "Daylight photos of the living room",
      "Balcony & sea-view shot",
      "Compound layout with unit marked",
    ],
    aiInsight:
      "Reach out to Tarek — a quick morning re-shoot usually clears this within a day.",
    whyNotListedTitle: "Why it isn't listed yet",
    whyNotListedText:
      "Our curation team flagged this property due to inconsistent lighting in the provided photography. To maintain our \"Premium Hospitality Finance\" brand promise, we require high-dynamic-range shots that highlight the waterfront view. Specifically, the living area photos appear underexposed, making the space look smaller than its actual footprint.",
    status: "Offline",
    reReviewEta: "~24h",
  },
];

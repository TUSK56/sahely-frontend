import type { RevenueSummary } from "./types";

export const MOCK_REVENUE_SUMMARY: RevenueSummary = {
  eyebrow: "Revenue Hub",
  totalLabel: "Total Revenue Earned",
  totalValue: 428290,
  changePercent: 14.2,
  changeCaption: "vs last period",
  chart: [
    { label: "Jan", value: 38 },
    { label: "Feb", value: 42 },
    { label: "Mar", value: 35 },
    { label: "Apr", value: 48 },
    { label: "May", value: 40 },
    { label: "Jun", value: 55 },
    { label: "Jul", value: 62, highlight: "current" },
    { label: "Aug", value: 90, highlight: "peak" },
    { label: "Sep", value: 46 },
    { label: "Oct", value: 39 },
    { label: "Nov", value: 33 },
    { label: "Dec", value: 44 },
  ],
  thisPeriod: { label: "This Month", value: 52400 },
  lastPeriod: { label: "This Season", value: 215800 },
  reportDetailsLabel: "View Report Details",
};

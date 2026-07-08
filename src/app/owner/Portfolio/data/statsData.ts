import type { KPIStat } from "./types";

export const MOCK_KPI_STATS: KPIStat[] = [
  {
    id: "lead-time",
    eyebrow: "Lead Time",
    value: "24.5",
    label: "Days average",
    changeText: "+4 days from last month",
    changeTone: "positive",
  },
  {
    id: "stay-length",
    eyebrow: "Stay Length",
    value: "6.2",
    label: "Nights average",
    changeText: "Stable performance",
    changeTone: "neutral",
  },
  {
    id: "repeat-guests",
    eyebrow: "Repeat Guests (Customer Retention)",
    value: "32%",
    label: "Loyalty rate",
    changeText: "Excellent retention",
    changeTone: "positive",
  },
];

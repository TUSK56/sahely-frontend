import type { PeakPerformance, PriceComparison } from "./types";

export const MOCK_PRICE_COMPARISON: PriceComparison = {
  eyebrow: "Pricing Efficiency",
  title: "ADR vs. Base Price",
  adr: 1250,
  basePrice: 1100,
  efficiencyNote:
    "Dynamic pricing successfully captured premium demand during weekend peaks, optimizing yield across the portfolio.",
};

export const MOCK_PEAK_PERFORMANCE: PeakPerformance = {
  eyebrow: "Seasonal Insights",
  peak: { label: "Peak Season (June - Sept)", revenueLabel: "$320k Rev", percent: 85 },
  offPeak: { label: "Off-Peak (Oct - May)", revenueLabel: "$108k Rev", percent: 35 },
  yieldOpportunity: { label: "Yield Opportunity", value: "+18% Expected" },
  nextPeakForecast: { label: "Next Peak Forecast", value: "Aug 15 - Sept 02" },
};

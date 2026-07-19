export type TimeRange = "yearly" | "monthly" | "weekly";

export interface RevenuePoint {
  label: string;
  value: number;
  highlight?: "current" | "peak";
}

export interface RevenueSummary {
  eyebrow: string;
  totalLabel: string;
  totalValue: number;
  changePercent: number;
  changeCaption: string;
  chart: RevenuePoint[];
  thisPeriod: { label: string; value: number };
  lastPeriod: { label: string; value: number };
  reportDetailsLabel: string;
}

export interface OccupancySummary {
  eyebrow: string;
  ratePercent: number;
  ringCaption: string;
  changeCaption: string;
  changeTone?: "positive" | "negative";
  subCaption: string;
  activeBookings: number;
  upcomingArrivals: number;
}

export interface PropertyPerformanceRow {
  id: string;
  name: string;
  assetId: string;
  location: string;
  imageUrl: string;
  revenue: number;
  occupancyPercent: number;
  rating: number;
}

export interface KPIStat {
  id: string;
  eyebrow: string;
  value: string;
  label: string;
  changeText: string;
  changeTone: "positive" | "neutral";
}

export interface PriceComparison {
  eyebrow: string;
  title: string;
  adr: number;
  basePrice: number;
  efficiencyNote: string;
}

export interface PeakPerformanceSegment {
  label: string;
  revenueLabel: string;
  percent: number;
}

export interface PeakPerformance {
  eyebrow: string;
  peak: PeakPerformanceSegment;
  offPeak: PeakPerformanceSegment;
  yieldOpportunity: { label: string; value: string };
  nextPeakForecast: { label: string; value: string };
}

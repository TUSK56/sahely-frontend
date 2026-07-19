import { formatShortDate } from "@/src/lib/utils";
import type {
  BestPerformingProperty,
  OccupancyAnalytics,
  PortfolioDashboardData,
  PortfolioKPIs,
  RevenueAnalytics,
  RevenueChartPoint,
} from "@/src/types/ownerPortfolio";
import { MOCK_OCCUPANCY_SUMMARY } from "./occupancyData";
import { MOCK_KPI_STATS } from "./statsData";
import type { KPIStat, OccupancySummary, PropertyPerformanceRow, RevenuePoint, RevenueSummary } from "./types";

const FALLBACK_PROPERTY_IMAGE = "/images/property.png";

function numberOf(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function textOf(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

// The API has no `highlight` concept — "peak" (highest revenue point) and
// "current" (most recent date) are derived from the real data so the chart
// keeps its existing peak/current bar coloring without fabricating a flag.
export function mapRevenueChart(points: RevenueChartPoint[] | undefined): RevenuePoint[] {
  if (!Array.isArray(points) || points.length === 0) return [];

  const sorted = [...points].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const peakValue = Math.max(...sorted.map((point) => numberOf(point.revenueEgp)));
  const lastDate = sorted[sorted.length - 1]?.date;

  return sorted.map((point) => {
    const revenueEgp = numberOf(point.revenueEgp);
    const parsedDate = new Date(point.date);
    const label = Number.isNaN(parsedDate.getTime()) ? point.date : formatShortDate(parsedDate);

    let highlight: RevenuePoint["highlight"];
    if (peakValue > 0 && revenueEgp === peakValue) highlight = "peak";
    else if (point.date === lastDate) highlight = "current";

    return { label, value: revenueEgp, highlight };
  });
}

export function mapRevenueSummary(data: RevenueAnalytics | undefined): RevenueSummary {
  return {
    eyebrow: "Revenue Hub",
    totalLabel: "Total Revenue Earned",
    totalValue: numberOf(data?.totalRevenueEgp),
    changePercent: numberOf(data?.changePercentage),
    changeCaption: "vs last period",
    chart: mapRevenueChart(data?.revenueChart),
    thisPeriod: { label: "This Month", value: numberOf(data?.thisMonthEgp) },
    lastPeriod: { label: "This Season", value: numberOf(data?.thisSeasonEgp) },
    reportDetailsLabel: "View Report Details",
  };
}

// activeBookings/upcomingArrivals/subCaption/eyebrow/ringCaption have no
// equivalent in the occupancy group (only occupancyRate + changePercentage
// exist) — left on their mock values until the backend exposes them.
export function mapOccupancySummary(data: OccupancyAnalytics | undefined): OccupancySummary {
  const changePercentage = numberOf(data?.changePercentage);

  return {
    ...MOCK_OCCUPANCY_SUMMARY,
    ratePercent: numberOf(data?.occupancyRate),
    changeCaption: `${changePercentage >= 0 ? "+" : ""}${changePercentage}% vs last period`,
    changeTone: changePercentage < 0 ? "negative" : "positive",
  };
}

// eyebrow/label/changeText/changeTone per stat have no equivalent in
// portfolioKPIs (only leadTime/averageStay/repeatGuestsRate exist) — left
// on their mock values, only `value` is replaced with real data.
export function mapKpiStats(data: PortfolioKPIs | undefined): KPIStat[] {
  const realValueById: Record<string, string> = {
    "lead-time": `${numberOf(data?.leadTime)}`,
    "stay-length": `${numberOf(data?.averageStay)}`,
    "repeat-guests": `${Math.round(numberOf(data?.repeatGuestsRate))}%`,
  };

  return MOCK_KPI_STATS.map((stat) => ({
    ...stat,
    value: realValueById[stat.id] ?? stat.value,
  }));
}

// Only `id` is part of the confirmed contract for this group — every other
// field is read defensively with fallbacks, matching the pattern already
// used for the renters/booking property mapping elsewhere in this app.
export function mapBestPerformingProperties(
  items: BestPerformingProperty[] | undefined
): PropertyPerformanceRow[] {
  if (!Array.isArray(items)) return [];

  return items.map((raw, index) => {
    const item = record(raw);
    const id = textOf(item.id, `property-${index}`);
    const location =
      textOf(item.location) ||
      [textOf(item.city), textOf(item.governorate)].filter(Boolean).join(", ");

    return {
      id,
      name: textOf(item.name ?? item.title ?? item.propertyName, "Property"),
      assetId: textOf(item.assetId ?? item.code ?? item.reference, `Asset #${id.slice(0, 8).toUpperCase()}`),
      location,
      imageUrl: textOf(item.imageUrl ?? item.image ?? item.coverImageUrl, FALLBACK_PROPERTY_IMAGE),
      revenue: numberOf(item.revenueEgp ?? item.revenue),
      occupancyPercent: numberOf(item.occupancyRate ?? item.occupancyPercent),
      rating: numberOf(item.rating ?? item.averageRating),
    };
  });
}

export interface PortfolioDashboardView {
  revenueSummary: RevenueSummary;
  occupancySummary: OccupancySummary;
  kpiStats: KPIStat[];
  propertyRows: PropertyPerformanceRow[];
}

export function mapPortfolioDashboard(data: PortfolioDashboardData): PortfolioDashboardView {
  return {
    revenueSummary: mapRevenueSummary(data?.revenueAnalytics),
    occupancySummary: mapOccupancySummary(data?.occupancy),
    kpiStats: mapKpiStats(data?.portfolioKPIs),
    propertyRows: mapBestPerformingProperties(data?.bestPerformingProperties),
  };
}

import { formatCurrency, formatShortDate, formatSignedPercent, getPropertyImages } from "@/src/lib/utils";
import type {
  BestPerformingProperty,
  OccupancyAnalytics,
  OperationalMetrics,
  PortfolioDashboardData,
  PortfolioKPIs,
  RevenueAnalytics,
  RevenueChartPoint,
  Seasonality,
  SeasonSummary,
} from "@/src/types/ownerPortfolio";
import { MOCK_KPI_STATS } from "./statsData";
import type {
  KPIStat,
  OccupancySummary,
  PeakPerformance,
  PriceComparison,
  PropertyPerformanceRow,
  RevenuePoint,
  RevenueSummary,
} from "./types";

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

// eyebrow/ringCaption are section chrome with no equivalent in the API
// (same treatment as revenueSummary's static eyebrow/totalLabel below);
// subtitle comes straight from the occupancy group. activeBookings/
// upcomingArrivals prefer the top-level `operational` group (some payloads
// report them there instead), falling back to occupancy.* so either shape
// works without losing data.
export function mapOccupancySummary(
  data: OccupancyAnalytics | undefined,
  operational: OperationalMetrics | undefined
): OccupancySummary {
  const changePercentage = numberOf(data?.changePercentage);

  return {
    eyebrow: "Real-Time Performance",
    ratePercent: numberOf(data?.occupancyRate),
    ringCaption: "Portfolio Wide",
    changeCaption: `${changePercentage >= 0 ? "+" : ""}${changePercentage}% vs last period`,
    changeTone: changePercentage < 0 ? "negative" : "positive",
    subCaption: textOf(data?.subtitle),
    activeBookings: numberOf(operational?.activeBookings ?? data?.activeBookings),
    upcomingArrivals: numberOf(operational?.upcomingArrivals ?? data?.upcomingArrivals),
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
      // Left empty (never a static stock image) when the property has no
      // real photo, so PropertyPerformanceTable's row.imageUrl ? … : ImageOff
      // check actually shows the "no image" icon instead of masking it with
      // the same generic picture for every property that lacks one.
      imageUrl: textOf(getPropertyImages(item)[0]),
      revenue: numberOf(item.revenueEgp ?? item.revenue),
      occupancyPercent: numberOf(item.occupancyRate ?? item.occupancyPercent),
      rating: numberOf(item.rating ?? item.averageRating),
    };
  });
}

// eyebrow/title are section chrome with no equivalent in the API (same
// treatment as revenueSummary's static labels above); adr/basePrice come
// straight from revenueAnalytics' EGP fields, matching every other money
// figure on this dashboard.
export function mapPriceComparison(data: RevenueAnalytics | undefined): PriceComparison {
  const efficiency = numberOf(data?.pricingEfficiency);

  return {
    eyebrow: "Pricing Efficiency",
    title: "ADR vs. Base Price",
    adr: numberOf(data?.adrEgp),
    basePrice: numberOf(data?.averageBasePriceEgp),
    pricingEfficiency: efficiency,
    efficiencyNote:
      efficiency > 0
        ? `Dynamic pricing is running at ${efficiency}% efficiency, optimizing yield across the portfolio.`
        : "Pricing efficiency data will appear here once enough bookings are recorded.",
  };
}

function resolveSeasonSummary(raw: unknown): SeasonSummary {
  const item = record(raw);
  return {
    revenue: numberOf(item.revenue),
    revenueEgp: numberOf(item.revenueEgp),
    adr: numberOf(item.adr),
    adrEgp: numberOf(item.adrEgp),
    nights: numberOf(item.nights),
  };
}

// nextPeakForecast has no equivalent field in the seasonality group (only
// peak/off-peak revenue+adr+nights and a peak-vs-off-peak comparison exist)
// — left as an explicit "not available" note instead of an invented date.
export function mapPeakPerformance(seasonality: Seasonality | undefined): PeakPerformance {
  const peak = resolveSeasonSummary(seasonality?.peakSeason ?? seasonality?.peak);
  const offPeak = resolveSeasonSummary(seasonality?.offPeakSeason ?? seasonality?.offPeak);
  const comparison = record(seasonality?.comparison);

  const totalRevenue = peak.revenueEgp + offPeak.revenueEgp;
  const peakPercent = totalRevenue > 0 ? Math.round((peak.revenueEgp / totalRevenue) * 100) : 0;
  const offPeakPercent = totalRevenue > 0 ? 100 - peakPercent : 0;

  return {
    eyebrow: "Seasonal Insights",
    peak: {
      label: "Peak Season",
      revenueLabel: `${formatCurrency(peak.revenueEgp)} Rev`,
      percent: peakPercent,
    },
    offPeak: {
      label: "Off-Peak Season",
      revenueLabel: `${formatCurrency(offPeak.revenueEgp)} Rev`,
      percent: offPeakPercent,
    },
    yieldOpportunity: {
      label: "Yield Opportunity",
      value: `${formatSignedPercent(numberOf(comparison.revenueDifferencePercentage))} Expected`,
    },
    nextPeakForecast: {
      label: "Next Peak Forecast",
      value: "Not available yet",
    },
  };
}

export interface PortfolioDashboardView {
  revenueSummary: RevenueSummary;
  occupancySummary: OccupancySummary;
  kpiStats: KPIStat[];
  propertyRows: PropertyPerformanceRow[];
  priceComparison: PriceComparison;
  peakPerformance: PeakPerformance;
}

export function mapPortfolioDashboard(data: PortfolioDashboardData): PortfolioDashboardView {
  return {
    revenueSummary: mapRevenueSummary(data?.revenueAnalytics),
    occupancySummary: mapOccupancySummary(data?.occupancy, data?.operational),
    kpiStats: mapKpiStats(data?.portfolioKPIs),
    propertyRows: mapBestPerformingProperties(data?.bestPerformingProperties),
    priceComparison: mapPriceComparison(data?.revenueAnalytics),
    peakPerformance: mapPeakPerformance(data?.seasonality),
  };
}

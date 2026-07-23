export interface RevenueChartPoint {
  date: string;
  revenue: number;
  revenueEgp: number;
}

export interface RevenueAnalytics {
  totalRevenue: number;
  totalRevenueEgp: number;
  changePercentage: number;
  thisMonth: number;
  thisMonthEgp: number;
  thisSeason: number;
  thisSeasonEgp: number;
  revenueChart: RevenueChartPoint[];
  adr: number;
  adrEgp: number;
  averageBasePrice: number;
  averageBasePriceEgp: number;
  pricingEfficiency: number;
}

export interface OccupancyAnalytics {
  occupancyRate: number;
  changePercentage: number;
  subtitle: string;
  activeBookings: number;
  upcomingArrivals: number;
}

export interface SeasonSummary {
  revenue: number;
  revenueEgp: number;
  adr: number;
  adrEgp: number;
  nights: number;
}

export interface SeasonalityComparison {
  revenueDifference: number;
  revenueDifferenceEgp: number;
  revenueDifferencePercentage: number;
  adrDifference: number;
  adrDifferenceEgp: number;
}

// The peak/off-peak/comparison grouping keys aren't part of a confirmed
// sample payload yet, so the mapper reads several likely aliases defensively
// (see resolveSeasonSummary in mapPortfolioDashboard.ts) instead of assuming
// one exact shape.
export interface Seasonality {
  peakSeason?: SeasonSummary;
  offPeakSeason?: SeasonSummary;
  peak?: SeasonSummary;
  offPeak?: SeasonSummary;
  comparison?: SeasonalityComparison;
  [key: string]: unknown;
}

export interface PortfolioKPIs {
  leadTime: number;
  averageStay: number;
  repeatGuestsRate: number;
}

// Only `id` is a confirmed field for each row; every other field is read
// defensively in mapBestPerformingProperties, matching the pattern already
// used for the renters/booking property mapping elsewhere in this app.
export interface BestPerformingProperty {
  id: string;
  name?: string;
  title?: string;
  propertyName?: string;
  assetId?: string;
  code?: string;
  reference?: string;
  location?: string;
  city?: string;
  governorate?: string;
  imageUrl?: string;
  image?: string;
  coverImageUrl?: string;
  revenue?: number;
  revenueEgp?: number;
  occupancyRate?: number;
  occupancyPercent?: number;
  rating?: number;
  averageRating?: number;
}

export interface PortfolioDashboardData {
  revenueAnalytics: RevenueAnalytics;
  occupancy: OccupancyAnalytics;
  seasonality?: Seasonality;
  bestPerformingProperties: BestPerformingProperty[];
  portfolioKPIs: PortfolioKPIs;
}

export interface GetPortfolioDashboardResponse {
  success: boolean;
  data: PortfolioDashboardData;
}

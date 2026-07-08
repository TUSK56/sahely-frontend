"use client";

import { useState } from "react";
import Navbar from "@/src/components/shared/Navbar";
import { DashboardHeader } from "./components/DashboardHeader";
import { RevenueChartCard } from "./components/RevenueChartCard";
import { OccupancyCard } from "./components/OccupancyCard";
import { PropertyPerformanceTable } from "./components/PropertyPerformanceTable";
import { KPIStatsRow } from "./components/KPIStatsRow";
import { RevenueSummaryCard } from "./components/RevenueSummaryCard";
import { PerformanceCard } from "./components/PerformanceCard";
import { MOCK_REVENUE_SUMMARY } from "./data/revenueData";
import { MOCK_OCCUPANCY_SUMMARY } from "./data/occupancyData";
import { MOCK_PROPERTY_PERFORMANCE } from "./data/propertiesData";
import { MOCK_KPI_STATS } from "./data/statsData";
import { MOCK_PRICE_COMPARISON, MOCK_PEAK_PERFORMANCE } from "./data/pricingData";
import type { TimeRange } from "./data/types";

export default function PortfolioPage() {
  const [activeRange, setActiveRange] = useState<TimeRange>("yearly");

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          <DashboardHeader activeRange={activeRange} onRangeChange={setActiveRange} />

          <div className="flex flex-col gap-5">
            <RevenueChartCard summary={MOCK_REVENUE_SUMMARY} />

            <OccupancyCard summary={MOCK_OCCUPANCY_SUMMARY} />

            <PropertyPerformanceTable rows={MOCK_PROPERTY_PERFORMANCE} />

            <KPIStatsRow stats={MOCK_KPI_STATS} />

            <div className="flex flex-col sm:flex-row gap-5">
              <RevenueSummaryCard comparison={MOCK_PRICE_COMPARISON} />
              <PerformanceCard performance={MOCK_PEAK_PERFORMANCE} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

"use client";

import { Bar, BarChart, Rectangle, ResponsiveContainer, Tooltip } from "recharts";
import type { BarShapeProps } from "recharts";
import { ArrowUpRight } from "lucide-react";
import type { RevenueSummary } from "../data/types";

interface RevenueChartCardProps {
  summary: RevenueSummary;
}

const BAR_COLORS = {
  default: "#E8ECF5",
  current: "#1B2A41",
  peak: "#C5A572",
};

function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatUsdWhole(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function RevenueChartCard({ summary }: RevenueChartCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex flex-col gap-0.5">
          <p className="
  font-inter
  font-normal
  text-[12px]
  leading-[16px]
  tracking-[1.8px]
  align-middle
 text-[#44474C] mb-0.5 ">
            {summary.eyebrow}
          </p>
          <span className=" sm:text-lg text-[#0F1E2D]">
            {summary.totalLabel}
          </span>
        </div>

        <div className="text-right shrink-0">
          <span className=" 
  text-[30px]
  leading-[30px]
  tracking-[0px]
  text-right
  align-middle
  text-[#C9A04A]">
            {formatUsd(summary.totalValue)}
          </span>
          <span className="flex items-center justify-end gap-0.5 text-xs font-semibold text-[#16A34A] ">
            <ArrowUpRight className="w-3.5 h-1.5" />
            {summary.changePercent}% {summary.changeCaption}
          </span>
        </div>
      </div>

      <div className="h-60 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={summary.chart} barCategoryGap="20%">
            <Tooltip
              cursor={false}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #EDEBE6 ",
                fontSize: 12,
              }}
              formatter={(value) => [`$${value}k`, "Revenue"]}
              labelFormatter={(label) => label}
            />
            <Bar
              dataKey="value"
              maxBarSize={30}
              shape={(props: BarShapeProps) => {
                const point = props.payload as (typeof summary.chart)[number];
                const fill =
                  point.highlight === "peak"
                    ? BAR_COLORS.peak
                    : point.highlight === "current"
                      ? BAR_COLORS.current
                      : BAR_COLORS.default;
                return (
                  <Rectangle
                    x={props.x}
                    y={props.y}
                    width={props.width}
                    height={props.height}
                    radius={[6, 6, 0, 0]}
                    fill={fill}
                  />
                );
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center mt-5 pt-4 border-t border-[#EDEBE6]">
        <div>
          <p className="text-[10px] font-medium uppercase  text-[#44474C]  mb-1 ">
            {summary.thisPeriod.label}
          </p>
          <p className="text-xl text-[#0F1E2D]">
            {formatUsdWhole(summary.thisPeriod.value)}
          </p>
        </div>
        <div className="w-px self-stretch bg-[#EDEBE6] mx-6" />
        <div>
          <p className="text-[10px] font-medium uppercase  text-[#44474C] mb-1">
            {summary.lastPeriod.label}
          </p>
          <p className="text-xl text-[#0F1E2D]">
            {formatUsdWhole(summary.lastPeriod.value)}
          </p>
        </div>
        <div className="flex-1" />
        <button
          type="button"
          className="text-xs font-semibold text-[#C9A04A] border-b border-[#C9A04A]  hover:text-[#B49362] cursor-pointer shrink-0"
        >
          {summary.reportDetailsLabel}
        </button>
      </div>
    </div>
  );
}

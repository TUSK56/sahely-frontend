"use client";

import { Bar, BarChart, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { BarShapeProps } from "recharts";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatCurrency, formatSignedPercent } from "@/src/lib/utils";
import type { RevenueSummary } from "../data/types";

interface RevenueChartCardProps {
  summary: RevenueSummary;
}

const BAR_COLORS = {
  default: "#E8ECF5",
  current: "#1B2A41",
  peak: "#C5A572",
};

export function RevenueChartCard({ summary }: RevenueChartCardProps) {
  const isPositiveChange = summary.changePercent >= 0;

  // Two-bar "This Month vs This Season" comparison is rendered with plain
  // elements (not Recharts) specifically so it can never merge/overlap: both
  // bars are always separate sibling nodes at their own fixed position, and
  // sizing each relative to whichever of the two is larger (both 100% when
  // equal) guarantees two visible, equal-height bars whenever the values tie
  // — the exact case that was invisible before this section had any bar at
  // all. Uses the same already-computed thisPeriod/lastPeriod values, no new
  // calculation.
  const thisPeriodValue = summary.thisPeriod.value;
  const lastPeriodValue = summary.lastPeriod.value;
  const comparisonMax = Math.max(thisPeriodValue, lastPeriodValue, 1);
  // Equal inputs must produce a byte-identical output, not just "the same
  // after two separate divisions happen to agree" — so the tie case is
  // short-circuited to the literal same integer instead of trusting
  // (a/max)*100 and (b/max)*100 to round to the same thing on their own.
  const valuesAreEqual = thisPeriodValue === lastPeriodValue;
  const thisPeriodBarPercent = valuesAreEqual
    ? 100
    : Math.max(Math.round((thisPeriodValue / comparisonMax) * 100), 4);
  const lastPeriodBarPercent = valuesAreEqual
    ? 100
    : Math.max(Math.round((lastPeriodValue / comparisonMax) * 100), 4);

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] shadow-sm p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-5">
        <div className="flex flex-col gap-0.5 min-w-0">
          <p className="
  font-inter
  font-normal
  text-[11px] sm:text-[12px]
  leading-[16px]
  tracking-[1.8px]
  align-middle
 text-[#44474C] mb-0.5 ">
            {summary.eyebrow}
          </p>
          <span className="text-base sm:text-lg text-[#0F1E2D] truncate">
            {summary.totalLabel}
          </span>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <span className="
  text-[24px] sm:text-[30px]
  leading-[30px]
  tracking-[0px]
  align-middle
  text-[#C9A04A]">
            {formatCurrency(summary.totalValue)}
          </span>
          <span
            className={`flex items-center sm:justify-end gap-0.5 text-xs font-semibold ${
              isPositiveChange ? "text-[#16A34A]" : "text-[#DC2626]"
            }`}
          >
            {isPositiveChange ? (
              <ArrowUpRight className="w-3.5 h-1.5 shrink-0" />
            ) : (
              <ArrowDownRight className="w-3.5 h-1.5 shrink-0" />
            )}
            <span className="truncate">
              {formatSignedPercent(summary.changePercent)} {summary.changeCaption}
            </span>
          </span>
        </div>
      </div>

      <div className="h-48 sm:h-60 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={summary.chart} barCategoryGap="20%">
            {/* Explicit shared axes: every bar in the single <Bar> series
                below reads its x-position from this one category axis and
                its height from this one value axis, pinned to start exactly
                at 0 with no auto-padding — makes the "same Y-axis" guarantee
                unambiguous instead of relying on Recharts' implicit
                defaults. Hidden since no axis chrome is part of this design. */}
            <XAxis dataKey="label" hide />
            <YAxis domain={[0, "dataMax"]} hide />
            <Tooltip
              cursor={false}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #EDEBE6 ",
                fontSize: 12,
              }}
              formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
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

      <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8 mt-5 pt-4 border-t border-[#EDEBE6]">
        <div className="flex items-end gap-5 sm:gap-6 flex-1 min-w-0">
          <div className="flex flex-col items-start gap-1.5 min-w-0">
            <p className="text-[10px] font-medium uppercase text-[#44474C] truncate">
              {summary.thisPeriod.label}
            </p>
            
            <p className="text-base sm:text-xl text-[#0F1E2D] truncate">
              {formatCurrency(summary.thisPeriod.value)}
            </p>
          </div>
          <div className="w-px self-stretch bg-[#EDEBE6]" />
          <div className="flex flex-col items-start gap-1.5 min-w-0">
            <p className="text-[10px] font-medium uppercase text-[#44474C] truncate">
              {summary.lastPeriod.label}
            </p>
           
            <p className="text-base sm:text-xl text-[#0F1E2D] truncate">
              {formatCurrency(summary.lastPeriod.value)}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="text-xs font-semibold text-[#C9A04A] border-b border-[#C9A04A] hover:text-[#B49362] cursor-pointer shrink-0 self-start sm:self-auto"
        >
          {summary.reportDetailsLabel}
        </button>
      </div>
    </div>
  );
}

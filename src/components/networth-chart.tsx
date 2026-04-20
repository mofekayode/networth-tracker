"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";

interface ChartDataPoint {
  date: string;
  netWorth: number;
}

interface NetWorthChartProps {
  data: ChartDataPoint[];
}

const ranges = [
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
  { label: "1y", days: 365 },
  { label: "All", days: 0 },
];

export function NetWorthChart({ data }: NetWorthChartProps) {
  const [selectedRange, setSelectedRange] = useState("30d");

  const filteredData = (() => {
    const range = ranges.find((r) => r.label === selectedRange);
    if (!range || range.days === 0) return data;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - range.days);
    return data.filter((d) => new Date(d.date) >= cutoff);
  })();

  const hasNegative = filteredData.some((d) => d.netWorth < 0);
  const minValue = Math.min(...filteredData.map((d) => d.netWorth));
  const maxValue = Math.max(...filteredData.map((d) => d.netWorth));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Net Worth Over Time
        </CardTitle>
        <div className="flex gap-1">
          {ranges.map((range) => (
            <Button
              key={range.label}
              variant={selectedRange === range.label ? "default" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setSelectedRange(range.label)}
            >
              {range.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {filteredData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={hasNegative ? "#f87171" : "#34d399"}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor={hasNegative ? "#f87171" : "#34d399"}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: "#888" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#888" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v)}
                domain={[minValue < 0 ? minValue * 1.1 : 0, maxValue * 1.1]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1a1a2e",
                  border: "1px solid #333",
                  borderRadius: "8px",
                  color: "#fff",
                }}
                formatter={(value) => [formatCurrency(value as number), "Net Worth"]}
              />
              <Area
                type="monotone"
                dataKey="netWorth"
                stroke={hasNegative ? "#f87171" : "#34d399"}
                fill="url(#netWorthGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No data yet. Snapshots are captured daily.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

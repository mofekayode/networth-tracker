"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface ProjectionDataPoint {
  month: number;
  netWorth: number;
  optimistic: number;
  pessimistic: number;
}

interface ProjectionChartProps {
  data: ProjectionDataPoint[];
}

export function ProjectionChart({ data }: ProjectionChartProps) {
  const monthLabels = data.map((d) => {
    const date = new Date();
    date.setMonth(date.getMonth() + d.month);
    return {
      ...d,
      label: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Net Worth Projection
        </CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={monthLabels}>
              <defs>
                <linearGradient id="optimisticGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="pessimisticGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f87171" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="projectionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#888" }}
                tickLine={false}
                axisLine={false}
                interval={Math.floor(data.length / 6)}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#888" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1a1a2e",
                  border: "1px solid #333",
                  borderRadius: "8px",
                  color: "#fff",
                }}
                formatter={(value, name) => [
                  formatCurrency(value as number),
                  name === "netWorth" ? "Projected" : name === "optimistic" ? "Optimistic" : "Pessimistic",
                ]}
              />
              <ReferenceLine y={0} stroke="#555" strokeDasharray="3 3" />
              <Area
                type="monotone"
                dataKey="optimistic"
                stroke="#34d399"
                fill="url(#optimisticGrad)"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <Area
                type="monotone"
                dataKey="pessimistic"
                stroke="#f87171"
                fill="url(#pessimisticGrad)"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <Area
                type="monotone"
                dataKey="netWorth"
                stroke="#60a5fa"
                fill="url(#projectionGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[350px] text-muted-foreground">
            Not enough data to project
          </div>
        )}
      </CardContent>
    </Card>
  );
}

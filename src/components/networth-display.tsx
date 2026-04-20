"use client";

import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface NetWorthDisplayProps {
  amount: number;
  change?: number;
  changeLabel?: string;
}

export function NetWorthDisplay({ amount, change, changeLabel = "vs last week" }: NetWorthDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-8">
      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Net Worth</p>
      <p
        className={cn(
          "text-6xl font-bold tracking-tight",
          amount >= 0 ? "text-emerald-400" : "text-red-400"
        )}
      >
        {amount < 0 ? "-" : ""}{formatCurrency(Math.abs(amount))}
      </p>
      {change !== undefined && (
        <p
          className={cn(
            "text-sm font-medium",
            change >= 0 ? "text-emerald-400" : "text-red-400"
          )}
        >
          {change >= 0 ? "+" : ""}{formatCurrency(change)} {changeLabel}
        </p>
      )}
    </div>
  );
}

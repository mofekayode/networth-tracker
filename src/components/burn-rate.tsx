"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface BurnRateProps {
  monthlyIncome: number;
  monthlyExpenses: number;
}

export function BurnRate({ monthlyIncome, monthlyExpenses }: BurnRateProps) {
  const burnRate = monthlyExpenses - monthlyIncome;
  const savingsRate = monthlyIncome > 0 ? (monthlyIncome - monthlyExpenses) / monthlyIncome : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">Monthly Income</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-emerald-400">{formatCurrency(monthlyIncome)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">Monthly Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-red-400">{formatCurrency(monthlyExpenses)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">Monthly Burn Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className={`text-2xl font-bold ${burnRate > 0 ? "text-red-400" : "text-emerald-400"}`}>
            {burnRate > 0 ? "-" : "+"}{formatCurrency(Math.abs(burnRate))}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">Savings Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className={`text-2xl font-bold ${savingsRate >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {(savingsRate * 100).toFixed(0)}%
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

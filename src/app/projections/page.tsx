"use client";

import { useEffect, useState, useCallback } from "react";
import { ProjectionChart } from "@/components/projection-chart";
import { MilestoneTracker } from "@/components/milestone-tracker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency, formatCurrencyDetailed } from "@/lib/utils";
import { projectDebtPayoff } from "@/lib/projections";

interface ProjectionData {
  month: number;
  netWorth: number;
  optimistic: number;
  pessimistic: number;
}

interface MilestoneData {
  label: string;
  amount: number;
  projectedDate: string | null;
  achieved: boolean;
}

interface DebtInfo {
  name: string;
  amount: number;
  annualRate: number;
  monthlyPayment: number;
}

export default function ProjectionsPage() {
  const [projections, setProjections] = useState<ProjectionData[]>([]);
  const [milestones, setMilestones] = useState<MilestoneData[]>([]);
  const [currentNetWorth, setCurrentNetWorth] = useState(0);
  const [monthlyNetIncome, setMonthlyNetIncome] = useState(0);
  const [debts, setDebts] = useState<DebtInfo[]>([]);
  const [extraPayment, setExtraPayment] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projections");
      const data = await res.json();
      setProjections(data.projections || []);
      setMilestones(data.milestones || []);
      setCurrentNetWorth(data.currentNetWorth || 0);
      setMonthlyNetIncome(data.monthlyNetIncome || 0);
      setDebts(data.debts || []);
    } catch (error) {
      console.error("Failed to fetch projections:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // What-if calculation
  const extra = parseFloat(extraPayment) || 0;
  const debtPayoffData = debts.map((debt) => {
    const totalPayment = debt.monthlyPayment + extra / debts.length;
    const payoff = projectDebtPayoff(debt.amount, debt.annualRate, totalPayment);
    const payoffMonth = payoff.findIndex((d) => d.balance <= 0);
    return {
      name: debt.name,
      payoffMonths: payoffMonth >= 0 ? payoffMonth : null,
      totalPayment,
    };
  });

  const maxPayoffMonth = Math.max(
    ...debtPayoffData.map((d) => d.payoffMonths ?? 0),
    0
  );

  const debtFreeDate = maxPayoffMonth > 0
    ? new Date(
        new Date().getFullYear(),
        new Date().getMonth() + maxPayoffMonth,
        1
      ).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-muted-foreground">Loading projections...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Projections</h1>

      <ProjectionChart data={projections} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MilestoneTracker
          milestones={milestones}
          currentNetWorth={currentNetWorth}
        />

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              What-If Calculator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="extra">Extra monthly payment toward debt ($)</Label>
              <Input
                id="extra"
                type="number"
                placeholder="0"
                value={extraPayment}
                onChange={(e) => setExtraPayment(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Monthly net income</span>
                <span className="font-mono">
                  {formatCurrency(monthlyNetIncome)}
                </span>
              </div>

              {debtPayoffData.map((debt, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{debt.name}</span>
                  <span className="font-mono">
                    {debt.payoffMonths !== null
                      ? `${debt.payoffMonths} mo — ${new Date(new Date().getFullYear(), new Date().getMonth() + debt.payoffMonths, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
                      : "N/A"}
                  </span>
                </div>
              ))}

              {debtFreeDate && (
                <>
                  <div className="border-t border-border pt-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Debt-free by</span>
                      <span className="font-semibold text-emerald-400">
                        {debtFreeDate}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {debts.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No debts tracked. Add debts on the Accounts page to see projections.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Debt Payoff Details */}
      {debts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Debt Payoff Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {debts.map((debt, i) => {
                const payoff = debtPayoffData[i];
                return (
                  <div key={i} className="rounded-lg border border-border p-4 space-y-2">
                    <p className="font-medium">{debt.name}</p>
                    <p className="text-2xl font-bold text-red-400 font-mono">
                      {formatCurrencyDetailed(debt.amount)}
                    </p>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>Rate: {(debt.annualRate * 100).toFixed(1)}%</p>
                      <p>Payment: {formatCurrencyDetailed(payoff.totalPayment)}/mo</p>
                      {payoff.payoffMonths !== null && (
                        <p className="text-emerald-400">
                          Paid off in {payoff.payoffMonths} mo ({new Date(new Date().getFullYear(), new Date().getMonth() + payoff.payoffMonths, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" })})
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

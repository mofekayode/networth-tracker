"use client";

import { useEffect, useState, useCallback } from "react";
import { NetWorthDisplay } from "@/components/networth-display";
import { SourceBreakdown } from "@/components/source-breakdown";
import { NetWorthChart } from "@/components/networth-chart";
import { BurnRate } from "@/components/burn-rate";
import { Button } from "@/components/ui/button";

interface NetWorthData {
  netWorth: number;
  totalAssets: number;
  totalLiabilities: number;
  assets: { name: string; institution: string; balance: number }[];
  liabilities: { name: string; institution: string; balance: number; type?: string }[];
  change?: number;
}

interface TransactionStats {
  monthlyIncome: number;
  monthlyExpenses: number;
}

interface SnapshotPoint {
  date: string;
  netWorth: number;
}

export default function DashboardPage() {
  const [networthData, setNetworthData] = useState<NetWorthData | null>(null);
  const [stats, setStats] = useState<TransactionStats>({ monthlyIncome: 0, monthlyExpenses: 0 });
  const [chartData, setChartData] = useState<SnapshotPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [nwRes, settingsRes, bucketsRes] = await Promise.all([
        fetch("/api/networth"),
        fetch("/api/settings"),
        fetch("/api/expenses"),
      ]);

      const nwData = await nwRes.json();
      const settings = await settingsRes.json();
      const bucketsList = await bucketsRes.json();
      const bucketTotal = (bucketsList as { amount: number }[]).reduce(
        (sum: number, b: { amount: number }) => sum + b.amount,
        0
      );

      setNetworthData(nwData);

      // Use manual income settings if available, fall back to transaction data
      if (settings.income) {
        const freq = settings.incomeFrequency || "monthly";
        const raw = parseFloat(settings.income) || 0;
        const monthly =
          freq === "weekly" ? raw * (52 / 12)
          : freq === "biweekly" ? raw * (26 / 12)
          : freq === "semimonthly" ? raw * 2
          : raw;
        setStats({
          monthlyIncome: monthly,
          monthlyExpenses: bucketTotal > 0 ? bucketTotal : parseFloat(settings.monthlyExpenses) || 0,
        });
      } else {
        const txnRes = await fetch("/api/transactions?days=30");
        const txnData = await txnRes.json();
        setStats({
          monthlyIncome: txnData.monthlyIncome || 0,
          monthlyExpenses: txnData.monthlyExpenses || 0,
        });
      }

      // Trigger snapshot, then fetch all historical snapshots for the chart
      await fetch("/api/snapshot", { method: "POST" });
      const snapRes = await fetch("/api/snapshot");
      const snapData = await snapRes.json();
      setChartData(snapData);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading && !networthData) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <NetWorthDisplay
        amount={networthData?.netWorth ?? 0}
        change={networthData?.change}
        changeLabel="vs last week"
      />

      <BurnRate
        monthlyIncome={stats.monthlyIncome}
        monthlyExpenses={stats.monthlyExpenses}
      />

      <SourceBreakdown
        assets={networthData?.assets ?? []}
        liabilities={networthData?.liabilities ?? []}
      />

      <NetWorthChart data={chartData} />
    </div>
  );
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { projectNetWorth } from "@/lib/projections";
import type { Account, ManualDebt, Transaction } from "@/generated/prisma/client";

function toMonthlyIncome(amount: number, frequency: string): number {
  switch (frequency) {
    case "weekly":
      return amount * (52 / 12);
    case "biweekly":
      return amount * (26 / 12);
    case "semimonthly":
      return amount * 2;
    case "monthly":
    default:
      return amount;
  }
}

export async function GET() {
  // Get all debts with interest
  const manualDebts: ManualDebt[] = await prisma.manualDebt.findMany({
    where: { isPaidOff: false },
  });

  const creditAccounts: Account[] = await prisma.account.findMany({
    where: { isDebt: true, isActive: true },
  });

  // Check for manual income/expense settings
  const settings = await prisma.settings.findMany();
  const settingsMap: Record<string, string> = {};
  for (const s of settings) {
    settingsMap[s.key] = s.value;
  }

  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  // Also check expense buckets
  const expenseBuckets = await prisma.expenseBucket.findMany();
  const bucketTotal = expenseBuckets.reduce(
    (sum: number, b: { amount: number }) => sum + b.amount,
    0
  );

  if (settingsMap.income) {
    // Use manual income settings
    monthlyIncome = toMonthlyIncome(
      parseFloat(settingsMap.income) || 0,
      settingsMap.incomeFrequency || "monthly"
    );
    // Prefer bucket total if buckets exist, otherwise fall back to settings
    monthlyExpenses = bucketTotal > 0 ? bucketTotal : parseFloat(settingsMap.monthlyExpenses) || 0;
  } else {
    // Fall back to transaction-based estimation
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const recentTxns: Transaction[] = await prisma.transaction.findMany({
      where: { date: { gte: threeMonthsAgo } },
    });

    const months = Math.max(
      1,
      (Date.now() - threeMonthsAgo.getTime()) / (30 * 24 * 60 * 60 * 1000)
    );

    const totalIncome = recentTxns
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalExpenses = recentTxns
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    monthlyIncome = totalIncome / months;
    monthlyExpenses = totalExpenses / months;
  }

  const monthlyNetIncome = monthlyIncome - monthlyExpenses;

  // Current net worth
  const accounts: Account[] = await prisma.account.findMany({
    where: { isActive: true },
  });
  const totalAssets = accounts
    .filter((a) => !a.isDebt)
    .reduce((sum, a) => sum + a.currentBalance, 0);
  const totalAccountDebt = accounts
    .filter((a) => a.isDebt)
    .reduce((sum, a) => sum + Math.abs(a.currentBalance), 0);
  const totalManualDebt = manualDebts.reduce((sum, d) => sum + d.amount, 0);
  const currentNetWorth = totalAssets - totalAccountDebt - totalManualDebt;

  const debts = [
    ...manualDebts.map((d) => ({
      name: d.name,
      amount: d.amount,
      annualRate: d.interestRate,
      monthlyPayment: d.minimumPayment,
    })),
    ...creditAccounts.map((a) => ({
      name: a.name,
      amount: Math.abs(a.currentBalance),
      annualRate: 0.2,
      monthlyPayment: Math.abs(a.currentBalance) * 0.02,
    })),
  ];

  const { projections, milestones } = projectNetWorth(
    currentNetWorth,
    monthlyNetIncome,
    debts.map((d) => ({
      amount: d.amount,
      annualRate: d.annualRate,
      monthlyPayment: d.monthlyPayment,
    })),
    60,
    0.2
  );

  return NextResponse.json({
    projections,
    milestones: milestones.map((m) => ({
      ...m,
      projectedDate: m.projectedDate?.toISOString() || null,
    })),
    currentNetWorth,
    monthlyIncome,
    monthlyExpenses,
    monthlyNetIncome,
    debts: debts.map((d) => ({
      name: d.name,
      amount: d.amount,
      annualRate: d.annualRate,
      monthlyPayment: d.monthlyPayment,
    })),
  });
}

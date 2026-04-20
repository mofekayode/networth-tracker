import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { Account, ManualDebt, BalanceSnapshot } from "@/generated/prisma/client";

export async function GET() {
  // Get all active accounts
  const accounts: Account[] = await prisma.account.findMany({
    where: { isActive: true },
  });

  // Get all unpaid manual debts
  const debts: ManualDebt[] = await prisma.manualDebt.findMany({
    where: { isPaidOff: false },
  });

  // Calculate assets and liabilities
  const assets = accounts
    .filter((a) => !a.isDebt)
    .map((a) => ({
      name: a.name,
      institution: a.institution,
      balance: a.currentBalance,
    }));

  const accountLiabilities = accounts
    .filter((a) => a.isDebt)
    .map((a) => ({
      name: a.name,
      institution: a.institution,
      balance: Math.abs(a.currentBalance),
      type: a.type === "credit" ? "Credit Card" : a.type === "loan" ? "Loan" : "Other",
    }));

  const debtLiabilities = debts.map((d) => ({
    name: d.name,
    institution: "Manual",
    balance: d.amount,
    type: "Tax & Other",
  }));

  const liabilities = [...accountLiabilities, ...debtLiabilities];

  const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = liabilities.reduce((sum, l) => sum + l.balance, 0);
  const netWorth = totalAssets - totalLiabilities;

  // Get last snapshot for change calculation
  const lastSnapshot: BalanceSnapshot | null = await prisma.balanceSnapshot.findFirst({
    where: { accountId: null, debtId: null },
    orderBy: { date: "desc" },
  });

  const weekAgoSnapshot: BalanceSnapshot | null = await prisma.balanceSnapshot.findFirst({
    where: {
      accountId: null,
      debtId: null,
      date: { lte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    },
    orderBy: { date: "desc" },
  });

  return NextResponse.json({
    netWorth,
    totalAssets,
    totalLiabilities,
    assets,
    liabilities,
    change: weekAgoSnapshot ? netWorth - weekAgoSnapshot.balance : undefined,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { Transaction } from "@/generated/prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId");
  const days = parseInt(searchParams.get("days") || "90");

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const where: Record<string, unknown> = {
    date: { gte: cutoff },
  };

  if (accountId) {
    where.accountId = accountId;
  }

  const transactions: (Transaction & { account: { name: string } })[] = await prisma.transaction.findMany({
    where,
    include: {
      account: { select: { name: true } },
    },
    orderBy: { date: "desc" },
    take: 500,
  });

  // Calculate burn rate (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentTxns: Transaction[] = await prisma.transaction.findMany({
    where: { date: { gte: thirtyDaysAgo } },
  });

  const monthlyIncome = recentTxns
    .filter((t) => t.amount < 0) // negative = money in (Plaid)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyExpenses = recentTxns
    .filter((t) => t.amount > 0) // positive = money out (Plaid)
    .reduce((sum, t) => sum + t.amount, 0);

  const formatted = transactions.map((t) => ({
    id: t.id,
    name: t.name,
    amount: t.amount,
    date: t.date.toISOString(),
    category: t.category,
    accountName: t.account.name,
    isRecurring: t.isRecurring,
  }));

  return NextResponse.json({
    transactions: formatted,
    monthlyIncome,
    monthlyExpenses,
  });
}

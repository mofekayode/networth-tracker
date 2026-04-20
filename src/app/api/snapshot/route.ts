import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { Account, ManualDebt, BalanceSnapshot } from "@/generated/prisma/client";

export async function GET() {
  // Return all net worth snapshots (where accountId and debtId are null)
  const snapshots = await prisma.balanceSnapshot.findMany({
    where: { accountId: null, debtId: null },
    orderBy: { date: "asc" },
    select: { date: true, balance: true },
  });

  const data = snapshots.map((s) => ({
    date: s.date.toISOString().split("T")[0],
    netWorth: s.balance,
  }));

  return NextResponse.json(data);
}

export async function POST() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if snapshot already exists for today
  const existing: BalanceSnapshot | null = await prisma.balanceSnapshot.findFirst({
    where: {
      accountId: null,
      debtId: null,
      date: { gte: today },
    },
  });

  if (existing) {
    // Recalculate and update today's snapshot with the latest net worth
    const accts: Account[] = await prisma.account.findMany({ where: { isActive: true } });
    const dbts: ManualDebt[] = await prisma.manualDebt.findMany({ where: { isPaidOff: false } });
    const assets = accts.filter((a) => !a.isDebt).reduce((sum, a) => sum + a.currentBalance, 0);
    const acctDebt = accts.filter((a) => a.isDebt).reduce((sum, a) => sum + Math.abs(a.currentBalance), 0);
    const manualDebt = dbts.reduce((sum, d) => sum + d.amount, 0);
    const currentNetWorth = assets - acctDebt - manualDebt;

    const updated = await prisma.balanceSnapshot.update({
      where: { id: existing.id },
      data: { balance: currentNetWorth },
    });
    return NextResponse.json({ message: "Snapshot updated for today", snapshot: updated });
  }

  // Calculate current net worth
  const accounts: Account[] = await prisma.account.findMany({
    where: { isActive: true },
  });
  const debts: ManualDebt[] = await prisma.manualDebt.findMany({
    where: { isPaidOff: false },
  });

  const totalAssets = accounts
    .filter((a) => !a.isDebt)
    .reduce((sum, a) => sum + a.currentBalance, 0);
  const totalAccountDebt = accounts
    .filter((a) => a.isDebt)
    .reduce((sum, a) => sum + Math.abs(a.currentBalance), 0);
  const totalManualDebt = debts.reduce((sum, d) => sum + d.amount, 0);
  const netWorth = totalAssets - totalAccountDebt - totalManualDebt;

  // Create net worth snapshot
  const snapshot = await prisma.balanceSnapshot.create({
    data: {
      balance: netWorth,
      date: today,
    },
  });

  // Create individual account snapshots
  for (const account of accounts) {
    await prisma.balanceSnapshot.upsert({
      where: {
        accountId_date: {
          accountId: account.id,
          date: today,
        },
      },
      update: { balance: account.currentBalance },
      create: {
        accountId: account.id,
        balance: account.currentBalance,
        date: today,
      },
    });
  }

  // Create debt snapshots
  for (const debt of debts) {
    await prisma.balanceSnapshot.create({
      data: {
        debtId: debt.id,
        balance: -debt.amount,
        date: today,
      },
    });
  }

  return NextResponse.json({ message: "Snapshot created", snapshot });
}

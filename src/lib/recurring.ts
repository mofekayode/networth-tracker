interface TransactionGroup {
  name: string;
  transactions: { amount: number; date: Date }[];
}

export interface DetectedRecurring {
  name: string;
  amount: number;
  frequency: "monthly" | "weekly" | "yearly";
  category?: string;
  lastSeen: Date;
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[0-9#*]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectRecurringExpenses(
  transactions: { name: string; amount: number; date: Date; category?: string | null }[]
): DetectedRecurring[] {
  // Group by normalized name
  const groups = new Map<string, TransactionGroup & { category?: string }>();

  for (const txn of transactions) {
    if (txn.amount <= 0) continue; // Only expenses (positive = money out in Plaid convention)

    const key = normalizeName(txn.name);
    if (!key) continue;

    if (!groups.has(key)) {
      groups.set(key, { name: txn.name, transactions: [], category: txn.category || undefined });
    }
    groups.get(key)!.transactions.push({ amount: txn.amount, date: new Date(txn.date) });
  }

  const recurring: DetectedRecurring[] = [];

  for (const [, group] of groups) {
    if (group.transactions.length < 2) continue;

    // Sort by date
    group.transactions.sort((a, b) => a.date.getTime() - b.date.getTime());

    // Check amount similarity (within 20% variance)
    const amounts = group.transactions.map((t) => t.amount);
    const avgAmount = amounts.reduce((s, a) => s + a, 0) / amounts.length;
    const allSimilar = amounts.every(
      (a) => Math.abs(a - avgAmount) / avgAmount < 0.2
    );

    if (!allSimilar) continue;

    // Check periodicity
    const gaps: number[] = [];
    for (let i = 1; i < group.transactions.length; i++) {
      const dayGap =
        (group.transactions[i].date.getTime() - group.transactions[i - 1].date.getTime()) /
        (1000 * 60 * 60 * 24);
      gaps.push(dayGap);
    }

    const avgGap = gaps.reduce((s, g) => s + g, 0) / gaps.length;

    let frequency: "monthly" | "weekly" | "yearly" | null = null;
    if (avgGap >= 25 && avgGap <= 35) frequency = "monthly";
    else if (avgGap >= 5 && avgGap <= 9) frequency = "weekly";
    else if (avgGap >= 350 && avgGap <= 380) frequency = "yearly";

    if (!frequency) continue;

    recurring.push({
      name: group.name,
      amount: Math.round(avgAmount * 100) / 100,
      frequency,
      category: group.category,
      lastSeen: group.transactions[group.transactions.length - 1].date,
    });
  }

  return recurring;
}

interface DebtProjection {
  name: string;
  monthlyData: { month: number; balance: number }[];
  payoffMonth: number;
}

interface NetWorthProjection {
  month: number;
  netWorth: number;
  optimistic: number;
  pessimistic: number;
}

interface Milestone {
  label: string;
  amount: number;
  projectedDate: Date | null;
  achieved: boolean;
}

export function projectDebtPayoff(
  principal: number,
  annualRate: number,
  monthlyPayment: number,
  maxMonths: number = 360
): { month: number; balance: number }[] {
  const data: { month: number; balance: number }[] = [];
  let balance = principal;
  const monthlyRate = annualRate / 12;

  for (let month = 0; month <= maxMonths; month++) {
    data.push({ month, balance: Math.max(0, balance) });
    if (balance <= 0) break;

    const interest = balance * monthlyRate;
    balance = balance + interest - monthlyPayment;
  }

  return data;
}

export function projectNetWorth(
  currentNetWorth: number,
  monthlyNetIncome: number,
  debts: { amount: number; annualRate: number; monthlyPayment: number }[],
  months: number = 60,
  variance: number = 0.2
): { projections: NetWorthProjection[]; milestones: Milestone[] } {
  const projections: NetWorthProjection[] = [];
  let netWorth = currentNetWorth;
  let optimistic = currentNetWorth;
  let pessimistic = currentNetWorth;

  const milestoneAmounts = [0, 1000, 5000, 10000, 25000, 50000, 100000];
  const milestones: Milestone[] = milestoneAmounts.map((amount) => ({
    label: amount === 0 ? "$0 Net Worth" : `$${(amount / 1000).toFixed(0)}k`,
    amount,
    projectedDate: null,
    achieved: currentNetWorth >= amount,
  }));

  for (let month = 0; month <= months; month++) {
    projections.push({
      month,
      netWorth: Math.round(netWorth),
      optimistic: Math.round(optimistic),
      pessimistic: Math.round(pessimistic),
    });

    // Check milestones
    const now = new Date();
    for (const milestone of milestones) {
      if (!milestone.achieved && !milestone.projectedDate && netWorth >= milestone.amount) {
        milestone.projectedDate = new Date(now.getFullYear(), now.getMonth() + month, 1);
      }
    }

    // Calculate monthly interest on remaining debts
    let totalInterest = 0;
    for (const debt of debts) {
      if (debt.amount > 0) {
        totalInterest += debt.amount * (debt.annualRate / 12);
      }
    }

    netWorth += monthlyNetIncome - totalInterest;
    optimistic += monthlyNetIncome * (1 + variance) - totalInterest;
    pessimistic += monthlyNetIncome * (1 - variance) - totalInterest;

    // Reduce debt principals
    for (const debt of debts) {
      const interest = debt.amount * (debt.annualRate / 12);
      debt.amount = Math.max(0, debt.amount + interest - debt.monthlyPayment);
    }
  }

  // Fix milestone labels
  milestones[0].label = "$0 Net Worth";
  for (let i = 1; i < milestones.length; i++) {
    const amt = milestoneAmounts[i];
    if (amt >= 1000) {
      milestones[i].label = `$${amt / 1000}k`;
    }
  }

  return { projections, milestones };
}

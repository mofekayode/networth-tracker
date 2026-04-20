"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyDetailed } from "@/lib/utils";

interface RecurringExpenseItem {
  id: string;
  name: string;
  amount: number;
  frequency: string;
}

interface RecurringExpensesProps {
  expenses: RecurringExpenseItem[];
}

export function RecurringExpenses({ expenses }: RecurringExpensesProps) {
  const monthlyTotal = expenses.reduce((sum, exp) => {
    if (exp.frequency === "weekly") return sum + exp.amount * 4.33;
    if (exp.frequency === "yearly") return sum + exp.amount / 12;
    return sum + exp.amount;
  }, 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Recurring Expenses
          </CardTitle>
          <p className="text-lg font-bold text-red-400">
            {formatCurrencyDetailed(monthlyTotal)}/mo
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {expenses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No recurring expenses detected yet
          </p>
        ) : (
          expenses.map((exp) => (
            <div key={exp.id} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium">{exp.name}</span>
                <Badge variant="outline" className="text-xs">
                  {exp.frequency}
                </Badge>
              </div>
              <span className="font-mono text-red-400">
                {formatCurrencyDetailed(exp.amount)}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

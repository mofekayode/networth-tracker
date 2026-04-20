"use client";

import { useEffect, useState, useCallback } from "react";
import { AccountForm } from "@/components/account-form";
import { DebtForm } from "@/components/debt-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrencyDetailed, formatPercent, cn } from "@/lib/utils";

interface Account {
  id: string;
  name: string;
  type: string;
  institution: string;
  currentBalance: number;
  isDebt: boolean;
  isActive: boolean;
}

interface Debt {
  id: string;
  name: string;
  amount: number;
  interestRate: number;
  minimumPayment: number;
  notes: string | null;
  isPaidOff: boolean;
}

interface ExpenseBucket {
  id: string;
  name: string;
  amount: number;
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [buckets, setBuckets] = useState<ExpenseBucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBalance, setEditingBalance] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [income, setIncome] = useState("");
  const [incomeFrequency, setIncomeFrequency] = useState("monthly");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [newBucketName, setNewBucketName] = useState("");
  const [newBucketAmount, setNewBucketAmount] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [accountsRes, debtsRes, settingsRes, bucketsRes] = await Promise.all([
        fetch("/api/accounts"),
        fetch("/api/debts"),
        fetch("/api/settings"),
        fetch("/api/expenses"),
      ]);
      setAccounts(await accountsRes.json());
      setDebts(await debtsRes.json());
      setBuckets(await bucketsRes.json());
      const settings = await settingsRes.json();
      if (settings.income) setIncome(settings.income);
      if (settings.incomeFrequency) setIncomeFrequency(settings.incomeFrequency);
    } catch (error) {
      console.error("Failed to fetch accounts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalMonthlyExpenses = buckets.reduce((sum, b) => sum + b.amount, 0);

  const monthlyIncomeCalc =
    (parseFloat(income) || 0) *
    (incomeFrequency === "weekly"
      ? 52 / 12
      : incomeFrequency === "biweekly"
        ? 26 / 12
        : incomeFrequency === "semimonthly"
          ? 2
          : 1);

  const handleSaveIncome = async () => {
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        income,
        incomeFrequency,
        monthlyExpenses: totalMonthlyExpenses.toString(),
      }),
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const handleAddBucket = async () => {
    if (!newBucketName.trim() || !newBucketAmount) return;
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newBucketName.trim(),
        amount: parseFloat(newBucketAmount) || 0,
      }),
    });
    setNewBucketName("");
    setNewBucketAmount("");
    fetchData();
    // Also update the settings with new total
    const newTotal = totalMonthlyExpenses + (parseFloat(newBucketAmount) || 0);
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monthlyExpenses: newTotal.toString() }),
    });
  };

  const handleUpdateBucket = async (id: string) => {
    const bucket = buckets.find((b) => b.id === id);
    if (!bucket) return;
    await fetch("/api/expenses", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        name: bucket.name,
        amount: parseFloat(editValue) || 0,
      }),
    });
    setEditingBalance(null);
    setEditValue("");
    fetchData();
  };

  const handleDeleteBucket = async (id: string) => {
    await fetch(`/api/expenses?id=${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleAddAccount = async (account: {
    name: string;
    type: string;
    institution: string;
    currentBalance: number;
    isDebt: boolean;
  }) => {
    await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(account),
    });
    fetchData();
  };

  const handleUpdateBalance = async (id: string) => {
    const account = accounts.find((a) => a.id === id);
    if (!account) return;
    await fetch("/api/accounts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...account,
        currentBalance: parseFloat(editValue) || 0,
      }),
    });
    setEditingBalance(null);
    setEditValue("");
    fetchData();
  };

  const handleDeleteAccount = async (id: string) => {
    await fetch(`/api/accounts?id=${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleAddDebt = async (debt: {
    name: string;
    amount: number;
    interestRate: number;
    minimumPayment: number;
    notes: string;
  }) => {
    await fetch("/api/debts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(debt),
    });
    fetchData();
  };

  const handleUpdateDebtAmount = async (id: string) => {
    const debt = debts.find((d) => d.id === id);
    if (!debt) return;
    await fetch("/api/debts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...debt, amount: parseFloat(editValue) || 0 }),
    });
    setEditingBalance(null);
    setEditValue("");
    fetchData();
  };

  const handleMarkPaidOff = async (id: string) => {
    const debt = debts.find((d) => d.id === id);
    if (!debt) return;
    await fetch("/api/debts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...debt, isPaidOff: true, amount: 0 }),
    });
    fetchData();
  };

  const handleDeleteDebt = async (id: string) => {
    await fetch(`/api/debts?id=${id}`, { method: "DELETE" });
    fetchData();
  };

  if (loading && accounts.length === 0 && debts.length === 0) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
        <AccountForm onSubmit={handleAddAccount} />
      </div>

      {/* Income */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Income
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="income">Take-home Pay ($)</Label>
              <Input
                id="income"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="frequency">Pay Frequency</Label>
              <Select value={incomeFrequency} onValueChange={setIncomeFrequency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                  <SelectItem value="semimonthly">Semi-monthly (2x/mo)</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button size="sm" onClick={handleSaveIncome}>
              Save
            </Button>
            {settingsSaved && (
              <span className="text-sm text-emerald-400">Saved!</span>
            )}
            {income && (
              <span className="text-sm text-muted-foreground">
                = {formatCurrencyDetailed(monthlyIncomeCalc)}/mo
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Budget / Expense Buckets */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monthly Budget
            </CardTitle>
            <div className="text-right">
              <p className="text-lg font-bold text-red-400">
                {formatCurrencyDetailed(totalMonthlyExpenses)}/mo
              </p>
              {monthlyIncomeCalc > 0 && (
                <p className={cn(
                  "text-xs",
                  monthlyIncomeCalc - totalMonthlyExpenses >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                )}>
                  {monthlyIncomeCalc - totalMonthlyExpenses >= 0 ? "+" : ""}
                  {formatCurrencyDetailed(monthlyIncomeCalc - totalMonthlyExpenses)} left over
                </p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {buckets.map((bucket) => (
            <div key={bucket.id} className="flex items-center justify-between">
              <span className="text-sm font-medium">{bucket.name}</span>
              <div className="flex items-center gap-2">
                {editingBalance === `bucket-${bucket.id}` ? (
                  <>
                    <Input
                      type="number"
                      step="0.01"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-28 h-8 text-right"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUpdateBucket(bucket.id);
                        if (e.key === "Escape") setEditingBalance(null);
                      }}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateBucket(bucket.id)}
                    >
                      Save
                    </Button>
                  </>
                ) : (
                  <span
                    className="text-sm font-mono text-red-400 cursor-pointer hover:underline"
                    onClick={() => {
                      setEditingBalance(`bucket-${bucket.id}`);
                      setEditValue(bucket.amount.toString());
                    }}
                    title="Click to edit"
                  >
                    {formatCurrencyDetailed(bucket.amount)}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteBucket(bucket.id)}
                  className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
                >
                  &times;
                </Button>
              </div>
            </div>
          ))}

          {/* Add new bucket */}
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <Input
              placeholder="e.g., Rent, Groceries, Car"
              value={newBucketName}
              onChange={(e) => setNewBucketName(e.target.value)}
              className="h-8 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddBucket();
              }}
            />
            <Input
              type="number"
              step="0.01"
              placeholder="$"
              value={newBucketAmount}
              onChange={(e) => setNewBucketAmount(e.target.value)}
              className="w-28 h-8 text-right text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddBucket();
              }}
            />
            <Button size="sm" variant="outline" onClick={handleAddBucket}>
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Bank Accounts */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Bank Accounts</h2>
        {accounts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No accounts yet. Click &quot;Add Account&quot; to add your Chase, SoFi, or other accounts.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {accounts.map((account) => (
              <Card key={account.id} className={cn(!account.isActive && "opacity-60")}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="space-y-1">
                    <p className="font-medium">{account.name}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-muted-foreground">{account.institution}</p>
                      <Badge variant="secondary" className="text-xs">{account.type}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {editingBalance === account.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-32 h-8 text-right"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleUpdateBalance(account.id);
                            if (e.key === "Escape") setEditingBalance(null);
                          }}
                        />
                        <Button size="sm" variant="outline" onClick={() => handleUpdateBalance(account.id)}>
                          Save
                        </Button>
                      </div>
                    ) : (
                      <p
                        className={cn(
                          "text-lg font-mono font-semibold cursor-pointer hover:underline",
                          account.isDebt ? "text-red-400" : "text-emerald-400"
                        )}
                        onClick={() => {
                          setEditingBalance(account.id);
                          setEditValue(account.currentBalance.toString());
                        }}
                        title="Click to update balance"
                      >
                        {account.isDebt ? "-" : ""}{formatCurrencyDetailed(Math.abs(account.currentBalance))}
                      </p>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteAccount(account.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Manual Debts */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Manual Debts</h2>
          <DebtForm onSubmit={handleAddDebt} />
        </div>
        {debts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No manual debts. Click &quot;Add Debt&quot; to track debts like IRS payments.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {debts.map((debt) => (
              <Card key={debt.id} className={debt.isPaidOff ? "opacity-60" : ""}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{debt.name}</p>
                      {debt.isPaidOff && (
                        <Badge variant="secondary">Paid Off</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {debt.interestRate > 0 && (
                        <span>Rate: {formatPercent(debt.interestRate)}</span>
                      )}
                      {debt.minimumPayment > 0 && (
                        <span>Min: {formatCurrencyDetailed(debt.minimumPayment)}/mo</span>
                      )}
                      {debt.notes && <span>{debt.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {editingBalance === `debt-${debt.id}` ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-32 h-8 text-right"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleUpdateDebtAmount(debt.id);
                            if (e.key === "Escape") setEditingBalance(null);
                          }}
                        />
                        <Button size="sm" variant="outline" onClick={() => handleUpdateDebtAmount(debt.id)}>
                          Save
                        </Button>
                      </div>
                    ) : (
                      <p
                        className="text-lg font-mono font-semibold text-red-400 cursor-pointer hover:underline"
                        onClick={() => {
                          if (!debt.isPaidOff) {
                            setEditingBalance(`debt-${debt.id}`);
                            setEditValue(debt.amount.toString());
                          }
                        }}
                        title={debt.isPaidOff ? "" : "Click to update amount"}
                      >
                        -{formatCurrencyDetailed(debt.amount)}
                      </p>
                    )}
                    {!debt.isPaidOff && (
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkPaidOff(debt.id)}
                        >
                          Mark Paid
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteDebt(debt.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

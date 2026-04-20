"use client";

import { useEffect, useState, useCallback } from "react";
import { TransactionList } from "@/components/transaction-list";
import { RecurringExpenses } from "@/components/recurring-expenses";
import { BurnRate } from "@/components/burn-rate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Transaction {
  id: string;
  name: string;
  amount: number;
  date: string;
  category?: string | null;
  accountName?: string;
  isRecurring: boolean;
}

interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  frequency: string;
}

interface Account {
  id: string;
  name: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [selectedAccount, setSelectedAccount] = useState<string>("all");
  const [days, setDays] = useState("90");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ days });
      if (selectedAccount !== "all") {
        params.set("accountId", selectedAccount);
      }

      const [txnRes, accountsRes] = await Promise.all([
        fetch(`/api/transactions?${params}`),
        fetch("/api/accounts"),
      ]);

      const txnData = await txnRes.json();
      setTransactions(txnData.transactions || []);
      setMonthlyIncome(txnData.monthlyIncome || 0);
      setMonthlyExpenses(txnData.monthlyExpenses || 0);
      setAccounts(await accountsRes.json());

      // Detect recurring from transactions
      const recurringTxns = (txnData.transactions || []).filter(
        (t: Transaction) => t.isRecurring
      );
      // Group recurring by name
      const recurringMap = new Map<string, { amount: number; count: number }>();
      for (const txn of recurringTxns) {
        const existing = recurringMap.get(txn.name);
        if (existing) {
          existing.amount = (existing.amount + txn.amount) / 2;
          existing.count++;
        } else {
          recurringMap.set(txn.name, { amount: txn.amount, count: 1 });
        }
      }
      setRecurring(
        Array.from(recurringMap.entries()).map(([name, data]) => ({
          id: name,
          name,
          amount: data.amount,
          frequency: "monthly",
        }))
      );
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedAccount, days]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        <div className="flex items-center gap-2">
          <Select value={selectedAccount} onValueChange={setSelectedAccount}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All accounts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="180">180 days</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <BurnRate
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Transactions ({transactions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionList transactions={transactions} />
            </CardContent>
          </Card>
        </div>
        <div>
          <RecurringExpenses expenses={recurring} />
        </div>
      </div>
    </div>
  );
}

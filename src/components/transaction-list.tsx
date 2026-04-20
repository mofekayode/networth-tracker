"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyDetailed, formatDate, cn } from "@/lib/utils";

interface TransactionItem {
  id: string;
  name: string;
  amount: number;
  date: string;
  category?: string | null;
  accountName?: string;
  isRecurring: boolean;
}

interface TransactionListProps {
  transactions: TransactionItem[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        No transactions yet. Connect a bank account or sync to see transactions.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Account</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((txn) => (
          <TableRow key={txn.id}>
            <TableCell className="text-sm text-muted-foreground">
              {formatDate(txn.date)}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span className="font-medium">{txn.name}</span>
                {txn.isRecurring && (
                  <Badge variant="secondary" className="text-xs">
                    Recurring
                  </Badge>
                )}
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {txn.accountName || "-"}
            </TableCell>
            <TableCell>
              {txn.category && (
                <Badge variant="outline" className="text-xs">
                  {txn.category}
                </Badge>
              )}
            </TableCell>
            <TableCell
              className={cn(
                "text-right font-mono",
                txn.amount > 0 ? "text-red-400" : "text-emerald-400"
              )}
            >
              {txn.amount > 0 ? "-" : "+"}
              {formatCurrencyDetailed(Math.abs(txn.amount))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

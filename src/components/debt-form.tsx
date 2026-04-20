"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DebtFormProps {
  onSubmit: (debt: {
    name: string;
    amount: number;
    interestRate: number;
    minimumPayment: number;
    notes: string;
  }) => void;
  initialValues?: {
    name: string;
    amount: number;
    interestRate: number;
    minimumPayment: number;
    notes: string;
  };
  trigger?: React.ReactNode;
}

export function DebtForm({ onSubmit, initialValues, trigger }: DebtFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initialValues?.name || "");
  const [amount, setAmount] = useState(initialValues?.amount?.toString() || "");
  const [interestRate, setInterestRate] = useState(
    initialValues?.interestRate ? (initialValues.interestRate * 100).toString() : ""
  );
  const [minimumPayment, setMinimumPayment] = useState(
    initialValues?.minimumPayment?.toString() || ""
  );
  const [notes, setNotes] = useState(initialValues?.notes || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      amount: parseFloat(amount) || 0,
      interestRate: (parseFloat(interestRate) || 0) / 100,
      minimumPayment: parseFloat(minimumPayment) || 0,
      notes,
    });
    setOpen(false);
    if (!initialValues) {
      setName("");
      setAmount("");
      setInterestRate("");
      setMinimumPayment("");
      setNotes("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Add Debt</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialValues ? "Edit Debt" : "Add Manual Debt"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g., IRS Debt"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount Owed ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rate">Interest Rate (%)</Label>
              <Input
                id="rate"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment">Min. Monthly Payment ($)</Label>
              <Input
                id="payment"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={minimumPayment}
                onChange={(e) => setMinimumPayment(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Optional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            {initialValues ? "Update Debt" : "Add Debt"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

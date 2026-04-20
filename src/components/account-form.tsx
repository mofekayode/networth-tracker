"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AccountFormProps {
  onSubmit: (account: {
    name: string;
    type: string;
    institution: string;
    currentBalance: number;
    isDebt: boolean;
  }) => void;
  initialValues?: {
    name: string;
    type: string;
    institution: string;
    currentBalance: number;
  };
  trigger?: React.ReactNode;
}

const accountTypes = [
  { value: "checking", label: "Checking", isDebt: false },
  { value: "savings", label: "Savings", isDebt: false },
  { value: "credit", label: "Credit Card", isDebt: true },
  { value: "loan", label: "Loan", isDebt: true },
];

export function AccountForm({ onSubmit, initialValues, trigger }: AccountFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initialValues?.name || "");
  const [type, setType] = useState(initialValues?.type || "checking");
  const [institution, setInstitution] = useState(initialValues?.institution || "");
  const [balance, setBalance] = useState(initialValues?.currentBalance?.toString() || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const accountType = accountTypes.find((t) => t.value === type);
    onSubmit({
      name,
      type,
      institution,
      currentBalance: parseFloat(balance) || 0,
      isDebt: accountType?.isDebt ?? false,
    });
    setOpen(false);
    if (!initialValues) {
      setName("");
      setType("checking");
      setInstitution("");
      setBalance("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Add Account</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialValues ? "Edit Account" : "Add Account"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="institution">Institution</Label>
            <Input
              id="institution"
              placeholder="e.g., Chase, SoFi, Discover"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Account Name</Label>
            <Input
              id="name"
              placeholder="e.g., Chase Checking, SoFi Savings"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Account Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {accountTypes.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="balance">Current Balance ($)</Label>
            <Input
              id="balance"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full">
            {initialValues ? "Update Account" : "Add Account"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

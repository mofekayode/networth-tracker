"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyDetailed } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface AccountCardProps {
  name: string;
  institution: string;
  type: string;
  balance: number;
  isDebt: boolean;
  isActive: boolean;
}

export function AccountCard({ name, institution, type, balance, isDebt, isActive }: AccountCardProps) {
  return (
    <Card className={cn(!isActive && "opacity-60")}>
      <CardContent className="flex items-center justify-between p-4">
        <div className="space-y-1">
          <p className="font-medium">{name}</p>
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">{institution}</p>
            <Badge variant="secondary" className="text-xs">
              {type}
            </Badge>
            {!isActive && (
              <Badge variant="outline" className="text-xs">
                Closed
              </Badge>
            )}
          </div>
        </div>
        <p
          className={cn(
            "text-lg font-mono font-semibold",
            isDebt ? "text-red-400" : "text-emerald-400"
          )}
        >
          {isDebt ? "-" : ""}{formatCurrencyDetailed(Math.abs(balance))}
        </p>
      </CardContent>
    </Card>
  );
}

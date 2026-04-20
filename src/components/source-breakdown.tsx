"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrencyDetailed } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface SourceItem {
  name: string;
  institution: string;
  balance: number;
  type?: string;
}

interface SourceBreakdownProps {
  assets: SourceItem[];
  liabilities: SourceItem[];
}

export function SourceBreakdown({ assets, liabilities }: SourceBreakdownProps) {
  const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = liabilities.reduce((sum, l) => sum + l.balance, 0);

  // Group liabilities by type for debt breakdown
  const debtByType = liabilities.reduce<Record<string, number>>((acc, l) => {
    const type = l.type || "Other";
    acc[type] = (acc[type] || 0) + l.balance;
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Assets</CardTitle>
          <p className="text-2xl font-bold text-emerald-400">{formatCurrencyDetailed(totalAssets)}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {assets.map((item, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.institution}</p>
              </div>
              <p className="font-mono">{formatCurrencyDetailed(item.balance)}</p>
            </div>
          ))}
          {assets.length === 0 && (
            <p className="text-sm text-muted-foreground">No assets connected</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Liabilities</CardTitle>
          <p className="text-2xl font-bold text-red-400">-{formatCurrencyDetailed(totalLiabilities)}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {liabilities.map((item, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.institution}</p>
              </div>
              <p className="font-mono text-red-400">-{formatCurrencyDetailed(item.balance)}</p>
            </div>
          ))}
          {liabilities.length === 0 && (
            <p className="text-sm text-muted-foreground">No liabilities</p>
          )}
          {Object.keys(debtByType).length > 1 && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-3">Debt Breakdown</p>
              <div className="space-y-2">
                {Object.entries(debtByType)
                  .sort(([, a], [, b]) => b - a)
                  .map(([type, total]) => (
                    <div key={type} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{type}</span>
                        <span className="font-mono text-red-400">
                          -{formatCurrencyDetailed(total)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-red-400/70"
                          style={{
                            width: `${totalLiabilities > 0 ? (total / totalLiabilities) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

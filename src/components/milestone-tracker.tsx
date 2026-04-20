"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";

interface Milestone {
  label: string;
  amount: number;
  projectedDate: string | null;
  achieved: boolean;
}

interface MilestoneTrackerProps {
  milestones: Milestone[];
  currentNetWorth: number;
}

export function MilestoneTracker({ milestones, currentNetWorth }: MilestoneTrackerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Milestones
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {milestones.map((milestone, i) => {
          const progress = milestone.amount === 0
            ? currentNetWorth >= 0 ? 100 : Math.max(0, ((currentNetWorth + Math.abs(currentNetWorth)) / Math.abs(currentNetWorth)) * 100)
            : Math.min(100, Math.max(0, (currentNetWorth / milestone.amount) * 100));

          return (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 items-center justify-center rounded-full text-xs",
                      milestone.achieved
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {milestone.achieved ? "\u2713" : i + 1}
                  </span>
                  <span className={cn("font-medium", milestone.achieved && "text-emerald-400")}>
                    {milestone.label}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {milestone.achieved
                    ? "Achieved!"
                    : milestone.projectedDate
                      ? formatDate(milestone.projectedDate)
                      : "\u2014"}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted">
                <div
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    milestone.achieved ? "bg-emerald-500" : "bg-blue-500"
                  )}
                  style={{ width: `${Math.max(0, progress)}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

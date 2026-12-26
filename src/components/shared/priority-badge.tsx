import React from "react";
import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";

export type PriorityLevel = "high" | "medium" | "low" | "critical" | "routine";

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  critical: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]",
  high: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]",
  medium: "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]",
  low: "bg-muted text-muted-foreground",
  routine: "bg-[var(--fy-soft)] text-[var(--fy-text)]",
};

export function PriorityBadge({
  level,
  className,
}: {
  level: PriorityLevel;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
        PRIORITY_STYLES[level],
        className
      )}
    >
      <Flag className="h-3 w-3" />
      {level}
    </span>
  );
}

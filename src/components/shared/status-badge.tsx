import React from "react";
import { cn } from "@/lib/utils";

type StatusTone = "amber" | "blue" | "green" | "red" | "purple" | "slate";

const TONE_MAP: Record<StatusTone, string> = {
  amber: "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]",
  blue: "bg-blue-500/15 text-blue-600",
  green: "bg-[var(--fy-soft)] text-[var(--fy-text)]",
  red: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]",
  purple: "bg-violet-500/15 text-violet-600",
  slate: "bg-muted text-muted-foreground",
};

export function StatusBadge({
  label,
  tone = "slate",
  className,
}: {
  label: string;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
        TONE_MAP[tone],
        className
      )}
    >
      {label}
    </span>
  );
}

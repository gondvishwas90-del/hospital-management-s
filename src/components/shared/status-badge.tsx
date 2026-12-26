import React from "react";
import { cn } from "@/lib/utils";

type StatusTone = "amber" | "blue" | "green" | "red" | "purple" | "slate";

const TONE_MAP: Record<StatusTone, string> = {
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-blue-50 text-blue-700",
  green: "bg-emerald-50 text-emerald-700",
  red: "bg-rose-50 text-rose-700",
  purple: "bg-violet-50 text-violet-700",
  slate: "bg-slate-100 text-slate-700",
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

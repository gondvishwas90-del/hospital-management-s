"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MetricStripItem {
  id: string;
  label: string;
  value: string | number;
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function MetricStrip({
  items,
  className,
}: {
  items: MetricStripItem[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={item.onClick}
          className={cn(
            "fy-focus flex min-w-[148px] flex-1 items-center justify-between gap-2.5 rounded-[20px] px-3.5 py-3 text-left shadow-[var(--fy-shadow)] transition sm:flex-initial",
            item.active
              ? "bg-[var(--fy-soft)] ring-2 ring-[var(--fy-600)]"
              : "bg-card hover:-translate-y-0.5"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
              {item.icon}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold leading-tight text-foreground">
                {item.value}
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                {item.label}
              </div>
            </div>
          </div>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      ))}
    </div>
  );
}

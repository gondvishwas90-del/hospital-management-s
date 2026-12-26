"use client";

import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterPillOption<T extends string> {
  id: T;
  label: string;
  dotColorClass?: string;
  icon?: React.ReactNode;
  count?: number;
}

export function FilterToolbar<T extends string>({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  pills,
  activePill,
  onPillChange,
  rightSlot,
  className,
}: {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder: string;
  pills: FilterPillOption<T>[];
  activePill: T;
  onPillChange: (id: T) => void;
  rightSlot?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2.5 rounded-full bg-muted px-4 py-2.5 focus-within:ring-2 focus-within:ring-[var(--fy-600)]">
          <Search className="h-4 w-4 shrink-0 text-foreground" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-[var(--fy-faint)]"
          />
        </div>
        {rightSlot}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {pills.map((pill) => {
          const active = activePill === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onPillChange(pill.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                active
                  ? "fy-primary text-[#f2f8f4]"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {pill.dotColorClass && (
                <span className={cn("h-2 w-2 rounded-full", pill.dotColorClass)} />
              )}
              {pill.icon}
              <span>{pill.label}</span>
              {typeof pill.count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active ? "bg-white/20 text-white" : "bg-card text-foreground"
                  )}
                >
                  {pill.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

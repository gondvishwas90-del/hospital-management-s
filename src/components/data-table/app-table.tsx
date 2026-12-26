"use client";

import React from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface AppTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "center" | "right";
  className?: string;
  render: (row: T) => React.ReactNode;
}

export function AppTable<T>({
  data,
  columns,
  rowKey,
  loading = false,
  emptyIcon,
  emptyMessage = "No records found.",
  selectable = false,
  selectedKeys,
  onToggleRow,
  onToggleAll,
  minWidthClass = "min-w-[560px]",
  className,
}: {
  data: T[];
  columns: AppTableColumn<T>[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyIcon?: React.ReactNode;
  emptyMessage?: string;
  selectable?: boolean;
  selectedKeys?: Set<string>;
  onToggleRow?: (key: string) => void;
  onToggleAll?: (checked: boolean) => void;
  minWidthClass?: string;
  className?: string;
}) {
  if (loading) {
    return (
      <div className={cn("space-y-2.5", className)}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon ?? <span className="text-sm">—</span>}
        message={emptyMessage}
      />
    );
  }

  const allSelected =
    selectable &&
    data.length > 0 &&
    data.every((row) => selectedKeys?.has(rowKey(row)));

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className={cn("w-full text-left text-xs", minWidthClass)}>
        <thead>
          <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {selectable && (
              <th className="w-9 py-2.5 pr-3">
                <input
                  type="checkbox"
                  checked={Boolean(allSelected)}
                  onChange={(e) => onToggleAll?.(e.target.checked)}
                  aria-label="Select all rows"
                  className="h-4 w-4 rounded border-border"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "py-2.5 pr-4 last:pr-0",
                  col.align === "center" && "text-center",
                  col.align === "right" && "text-right",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {data.map((row) => {
            const key = rowKey(row);
            return (
              <tr key={key} className="hover:bg-muted/60">
                {selectable && (
                  <td className="py-3 pr-3">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedKeys?.has(key))}
                      onChange={() => onToggleRow?.(key)}
                      aria-label={`Select row ${key}`}
                      className="h-4 w-4 rounded border-border"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "py-3 pr-4 last:pr-0",
                      col.align === "center" && "text-center",
                      col.align === "right" && "text-right",
                      col.className
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

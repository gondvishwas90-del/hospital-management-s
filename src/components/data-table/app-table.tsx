"use client";

import React from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { usePreferences } from "@/contexts/preferences-context";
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
  const { effectivePrefs } = usePreferences();
  const { tableStyle } = effectivePrefs.components;
  const {
    rowHeight,
    stickyHeader,
    showRowNumbers,
    defaultSortOrder,
    compactColumns,
    rowsPerPage,
  } = effectivePrefs.tables;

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

  const orderedData = defaultSortOrder === "asc" ? [...data].reverse() : data;
  const visibleData =
    orderedData.length > rowsPerPage ? orderedData.slice(0, rowsPerPage) : orderedData;

  const visibleColumns =
    compactColumns && columns.length > 5
      ? [...columns.slice(0, 4), columns[columns.length - 1]]
      : columns;

  const allSelected =
    selectable &&
    visibleData.length > 0 &&
    visibleData.every((row) => selectedKeys?.has(rowKey(row)));

  const cellPadY =
    rowHeight === "small"
      ? "py-1.5"
      : rowHeight === "large"
      ? "py-4"
      : "py-3";

  const borderTableCls =
    tableStyle === "bordered"
      ? "border border-border rounded-xl [&_td]:border-r [&_td]:border-border/60 [&_th]:border-r [&_th]:border-border/60 [&_td:last-child]:border-r-0 [&_th:last-child]:border-r-0"
      : "";

  return (
    <div
      className={cn(
        "overflow-x-auto",
        stickyHeader && "max-h-[70vh] overflow-y-auto",
        borderTableCls,
        className
      )}
    >
      <table className={cn("w-full text-left text-xs", minWidthClass)}>
        <thead
          className={cn(
            stickyHeader && "sticky top-0 z-10 bg-card shadow-[0_1px_0_var(--border)]"
          )}
        >
          <tr
            className={cn(
              "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
              tableStyle === "minimal" ? "" : "border-b border-border"
            )}
          >
            {selectable && (
              <th className="w-9 py-2.5 pl-2 pr-3">
                <input
                  type="checkbox"
                  checked={Boolean(allSelected)}
                  onChange={(e) => onToggleAll?.(e.target.checked)}
                  aria-label="Select all rows"
                  className="h-4 w-4 rounded border-border"
                />
              </th>
            )}
            {showRowNumbers && <th className="w-10 py-2.5 pl-2 pr-2">#</th>}
            {visibleColumns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "py-2.5 px-2.5 first:pl-3 last:pr-3",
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
        <tbody
          className={cn(
            tableStyle === "minimal" ? "" : "divide-y divide-border/70"
          )}
        >
          {visibleData.map((row, idx) => {
            const key = rowKey(row);
            return (
              <tr key={key} className="hover:bg-muted/60">
                {selectable && (
                  <td className={cn(cellPadY, "pl-2 pr-3")}>
                    <input
                      type="checkbox"
                      checked={Boolean(selectedKeys?.has(key))}
                      onChange={() => onToggleRow?.(key)}
                      aria-label={`Select row ${key}`}
                      className="h-4 w-4 rounded border-border"
                    />
                  </td>
                )}
                {showRowNumbers && (
                  <td className={cn(cellPadY, "pl-2 pr-2 text-muted-foreground")}>
                    {idx + 1}
                  </td>
                )}
                {visibleColumns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      cellPadY,
                      "px-2.5 first:pl-3 last:pr-3",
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

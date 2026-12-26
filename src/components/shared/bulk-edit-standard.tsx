"use client";

import React from "react";
import { Button } from "@/components/ui/button";

export function BulkEditToolbar({
  selectedCount,
  dirtyCount = 0,
  onClearSelection,
  onBulkDelete,
  onSaveBulk,
}: {
  selectedCount: number;
  dirtyCount?: number;
  onClearSelection: () => void;
  onBulkDelete?: () => void;
  onSaveBulk?: () => void;
}) {
  if (selectedCount === 0 && dirtyCount === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[var(--fy-soft)] px-4 py-3 text-xs">
      <div className="font-semibold text-[var(--fy-text)]">
        {selectedCount > 0 && `${selectedCount} selected`}
        {selectedCount > 0 && dirtyCount > 0 && " · "}
        {dirtyCount > 0 && `${dirtyCount} unsaved edits`}
      </div>
      <div className="flex items-center gap-2">
        {selectedCount > 0 && (
          <Button size="sm" variant="secondary" onClick={onClearSelection}>
            Clear
          </Button>
        )}
        {selectedCount > 0 && onBulkDelete && (
          <Button size="sm" variant="danger" onClick={onBulkDelete}>
            Delete selected
          </Button>
        )}
        {dirtyCount > 0 && onSaveBulk && (
          <Button size="sm" onClick={onSaveBulk}>
            Save all changes
          </Button>
        )}
      </div>
    </div>
  );
}

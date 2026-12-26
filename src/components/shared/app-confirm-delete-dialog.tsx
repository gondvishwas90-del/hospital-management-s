"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { AppFormModal } from "./app-form-modal";
import { Button } from "../ui/button";

export function AppConfirmDeleteDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AppFormModal
      open={open}
      onClose={onCancel}
      title={title}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <div className="space-y-4 p-5">
        <p className="text-xs leading-relaxed text-slate-600">{description}</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </AppFormModal>
  );
}

"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";
import type { ActivityEvent } from "@/types/hms.types";
import { AppDrawer } from "./app-drawer";

export function AuditHistoryDrawer({
  open,
  onClose,
  title = "Security & Audit Log",
  subtitle = "Authentication and clinical events",
  events,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  events: ActivityEvent[];
}) {
  return (
    <AppDrawer
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <ShieldAlert className="h-4 w-4" />
        </div>
      }
    >
      <div className="relative space-y-5 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-border">
        {events.map((event) => (
          <div key={event.id} className="relative pl-6">
            <span className="absolute left-0 top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--fy-700)] bg-card" />
            <div className="text-xs font-semibold text-foreground">
              {event.action} · {event.module}
            </div>
            {event.detail && (
              <div className="mt-0.5 text-xs text-[var(--fy-rose)]">{event.detail}</div>
            )}
            <div className="mt-0.5 text-[11px] text-muted-foreground">
              {event.actor} · {event.timestamp}
            </div>
          </div>
        ))}
      </div>
    </AppDrawer>
  );
}

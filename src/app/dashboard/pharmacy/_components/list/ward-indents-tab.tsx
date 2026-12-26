"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Send, X } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { collectAllWardIndents } from "@/features/ipd/services/ipd.service";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";

export function PharmacyIndentsTab({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const {
    wardPatients,
    issueWardIndentFromPharmacy,
    cancelWardIndent,
  } = usePharmacy();

  const indents = useMemo(
    () => collectAllWardIndents(wardPatients),
    [wardPatients]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="IPD Ward Indents"
        subtitle="Medication indents sent by doctors & nursing stations (`IND2026-xxxxx`)"
      />

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        {indents.length === 0 ? (
          <EmptyState
            icon={<Send className="h-8 w-8 opacity-40" />}
            message="No ward indents pending. Indents sent from Doctor Ward Rounds or IPD Nursing Station appear here."
          />
        ) : (
          <div className="divide-y divide-border/70">
            {indents.map((ind) => {
              const requested = ind.qty ?? 1;
              const issued = ind.issuedQty ?? 0;
              const remaining = Math.max(0, requested - issued);
              return (
                <div
                  key={ind.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-foreground">
                        {ind.indentNumber ?? ind.id}
                      </span>
                      <StatusBadge
                        label={ind.status ?? "Sent"}
                        tone={
                          ind.status === "Issued"
                            ? "green"
                            : ind.status === "Cancelled"
                            ? "red"
                            : "amber"
                        }
                      />
                      <StatusBadge
                        label={ind.urgency}
                        tone={ind.urgency === "Urgent" ? "red" : "blue"}
                      />
                    </div>
                    <div className="mt-0.5 text-muted-foreground">
                      {ind.patientName} · {ind.ward} · Bed {ind.bed} · Requested by {ind.by} ({ind.sentAt})
                    </div>
                    <div className="mt-1 font-semibold text-foreground">
                      {ind.medicineName} — Issued {issued} of {requested} {ind.unit ?? "Strip"}
                    </div>
                  </div>

                  {ind.status !== "Issued" && ind.status !== "Cancelled" && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          issueWardIndentFromPharmacy({
                            wardPatientId: ind.ownerWardPatientId,
                            indentId: ind.id,
                            issueQty: remaining,
                          });
                          onToast(`Issued ${ind.medicineName} (${remaining}) to ${ind.ward}`);
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Issue from stock</span>
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          cancelWardIndent(ind.ownerWardPatientId, ind.id);
                          onToast("Ward indent cancelled");
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

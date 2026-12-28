"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Printer,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import { computeLabQueueCounts } from "@/features/laboratory/services/laboratory.service";
import type { LabResultsSubTab } from "@/features/laboratory/types/laboratory.types";
import type { LabOrderRecord } from "@/types/hms.types";

export function LabResultsTab({
  subTab,
  onChangeSubTab,
  onOpenEntry,
  onOpenCriticalCall,
  onToast,
}: {
  subTab: LabResultsSubTab;
  onChangeSubTab: (tab: LabResultsSubTab) => void;
  onOpenEntry: (order: LabOrderRecord) => void;
  onOpenCriticalCall: (order: LabOrderRecord) => void;
  onToast: (msg: string) => void;
}) {
  const { labOrders, verifyLabOrder, rejectLabSample } = useLaboratory();
  const [sampleScan, setSampleScan] = useState("");
  const [search, setSearch] = useState("");
  const [entryFilter, setEntryFilter] = useState<"all" | "draft">("all");

  const counts = useMemo(() => computeLabQueueCounts(labOrders), [labOrders]);

  const filteredOrders = useMemo(() => {
    const q = `${sampleScan} ${search}`.trim().toLowerCase();
    return labOrders.filter((o) => {
      if (subTab === "enter") {
        if (o.status !== "Ordered" && o.status !== "Sample Received") return false;
        if (entryFilter === "draft" && o.status !== "Sample Received") return false;
      } else if (subTab === "approval") {
        if (o.status !== "Result Entered") return false;
      } else {
        if (o.status !== "Verified") return false;
      }
      if (!q) return true;
      return `${o.orderNumber} ${o.patientName} ${o.uhid} ${o.testName} ${o.sampleBarcode ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [entryFilter, labOrders, sampleScan, search, subTab]);

  return (
    <div className="space-y-5">
      {/* Top 3 Pills matching reference */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "enter" as const,
            label: `Enter results (${counts.samplesCount + counts.entryCount})`,
            icon: FlaskConical,
          },
          {
            id: "approval" as const,
            label: `Approval (${counts.verificationCount})`,
            icon: ShieldCheck,
          },
          {
            id: "verified" as const,
            label: `Verified (${counts.verifiedCount})`,
            icon: CheckCircle2,
          },
        ].map((pill) => {
          const Icon = pill.icon;
          const active = subTab === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onChangeSubTab(pill.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                  : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{pill.label}</span>
            </button>
          );
        })}
      </div>

      <div>
        <h1 className="text-xl font-bold text-foreground">
          {subTab === "enter"
            ? "Enter results"
            : subTab === "approval"
            ? "Approval queue"
            : "Verified reports"}
        </h1>
        <p className="text-xs text-muted-foreground">
          {subTab === "enter"
            ? "Received samples, STAT first; drafts and reports sent back. Scan a sample number to open its tests."
            : subTab === "approval"
            ? "Sign off technician entries, check critical flags, and release verified reports."
            : "Released and signed pathology & radiology reports."}
        </p>
      </div>

      {subTab === "enter" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setEntryFilter("all")}
            className="flex items-center gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8eefd] text-[#2f55c9]">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-foreground">
                {counts.samplesCount + counts.entryCount}
              </div>
              <div className="text-xs text-muted-foreground">Enter result</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setEntryFilter("draft")}
            className="flex items-center gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]">
              <ClipboardCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-foreground">
                {counts.entryCount}
              </div>
              <div className="text-xs text-muted-foreground">
                Samples received
              </div>
            </div>
          </button>

          <div className="flex items-center gap-3 rounded-[18px] bg-card p-4 shadow-[var(--fy-shadow)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-foreground">
                {counts.overdueCount}
              </div>
              <div className="text-xs text-muted-foreground">Overdue here</div>
            </div>
          </div>
        </div>
      )}

      {/* Dual search inputs matching reference */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-xs">
          <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={sampleScan}
            onChange={(e) => setSampleScan(e.target.value)}
            placeholder="Scan or type sample no."
            className="pl-9"
          />
        </div>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Patient, UHID, order, test"
          className="flex-1 min-w-[240px] max-w-sm"
        />
      </div>

      {/* Order list */}
      <div className="space-y-3">
        {filteredOrders.map((o) => {
          const code = o.sampleBarcode ?? `S-${o.orderNumber}`;
          return (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-xs shadow-[var(--fy-shadow)]"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-foreground">
                    {o.testName}
                  </span>
                  {o.urgency !== "Routine" && (
                    <StatusBadge label={o.urgency} tone="red" />
                  )}
                  <StatusBadge
                    label={
                      o.status === "Ordered"
                        ? "Not scanned in"
                        : o.status === "Sample Received"
                        ? "Received"
                        : o.status
                    }
                    tone={
                      o.status === "Verified"
                        ? "green"
                        : o.status === "Sample Received"
                        ? "blue"
                        : "slate"
                    }
                  />
                  {o.hasCritical && (
                    <StatusBadge label="Critical flag" tone="red" />
                  )}
                </div>
                <div className="text-muted-foreground">
                  {o.patientName} &middot; {o.uhid} &middot; {o.doctorName}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {o.orderNumber} &middot; {o.orderedAt} &middot; {code}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {subTab === "enter" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        rejectLabSample(o.id);
                        onToast(`Rejected ${code} for recollection`);
                      }}
                      className="font-semibold text-[var(--fy-rose)] hover:underline"
                    >
                      Reject
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onOpenEntry(o)}
                    >
                      Enter result
                    </Button>
                  </>
                )}

                {subTab === "approval" && (
                  <>
                    {o.hasCritical && !o.criticalInformedAt && (
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        onClick={() => onOpenCriticalCall(o)}
                      >
                        Log critical call
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        verifyLabOrder(o.id);
                        onToast(`Verified & signed report ${o.orderNumber}`);
                      }}
                    >
                      Verify &amp; sign
                    </Button>
                  </>
                )}

                {subTab === "verified" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      onToast(`Prepared print for report ${o.orderNumber}`)
                    }
                    className="gap-1.5"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print report</span>
                  </Button>
                )}
              </div>
            </div>
          );
        })}

        {filteredOrders.length === 0 && (
          <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)]">
            <EmptyState
              icon={<FlaskConical className="h-8 w-8 opacity-40" />}
              message="No investigations match this view."
            />
          </div>
        )}
      </div>
    </div>
  );
}

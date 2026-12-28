"use client";

import React, { useMemo } from "react";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Clock,
  Droplets,
  FileCheck2,
  FlaskConical,
  Home,
  QrCode,
  RefreshCcw,
  ShieldAlert,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import { computeLabQueueCounts } from "@/features/laboratory/services/laboratory.service";
import type {
  LabResultsSubTab,
  LabScreenId,
  LabTodaySubTab,
} from "@/features/laboratory/types/laboratory.types";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { LabOrderRecord } from "@/types/hms.types";

export function LabDashboardTab({
  onJump,
  onOpenEntry,
}: {
  onJump: (
    screen: LabScreenId,
    opts?: { todayTab?: LabTodaySubTab; resultsTab?: LabResultsSubTab }
  ) => void;
  onOpenEntry: (order: LabOrderRecord) => void;
}) {
  const {
    config,
    bills,
    labOrders,
    qcItems,
    homeVisits,
    rejectedOrderIds,
  } = useLaboratory();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const counts = useMemo(() => computeLabQueueCounts(labOrders), [labOrders]);

  const todayStats = useMemo(() => {
    const todayOrders = labOrders.filter((o) =>
      o.orderedAt.startsWith("24 Dec") || o.orderedAt.includes(TODAY_ISO)
    );
    const labRevenueToday = bills
      .filter(
        (b) =>
          b.date === TODAY_ISO &&
          b.status !== "Draft" &&
          b.items.some((i) => i.category === "Lab")
      )
      .reduce((s, b) => s + b.netPayable, 0);
    return {
      orderedCount: todayOrders.length,
      collectedCount: labOrders.filter((o) => o.sampleReceivedAt).length,
      revenueToday: labRevenueToday,
    };
  }, [bills, labOrders]);

  const overdueOrders = useMemo(() => {
    return [...labOrders]
      .filter((o) => o.status !== "Verified")
      .sort((a, b) => {
        if (a.urgency === "STAT" && b.urgency !== "STAT") return -1;
        if (b.urgency === "STAT" && a.urgency !== "STAT") return 1;
        return 0;
      });
  }, [labOrders]);

  const criticalPending = useMemo(
    () => labOrders.filter((o) => o.hasCritical && !o.criticalInformedAt),
    [labOrders]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-foreground">
            Lab summary
          </h1>
          <p className="text-xs text-muted-foreground">
            Samples and results at each stage, turnaround and critical values.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => onJump("today", { todayTab: "receive" })}
          className="gap-2 rounded-xl"
        >
          <QrCode className="h-4 w-4" />
          <span>Receive samples (F2)</span>
        </Button>
      </div>

      {/* Hero banner */}
      <div className="fy-hero relative overflow-hidden rounded-[20px] p-5">
        <div className="relative z-10 space-y-4">
          <div className="text-xs font-medium text-[#b9e6cb]">
            Today, {DISPLAY_DATE}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2">
              <FlaskConical className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Tests ordered</div>
                <div className="text-lg font-bold text-white">
                  {todayStats.orderedCount}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "collect" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <Droplets className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Samples collected</div>
                <div className="text-lg font-bold text-white">
                  {todayStats.collectedCount}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("results", { resultsTab: "verified" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Reports verified</div>
                <div className="text-lg font-bold text-white">
                  {counts.verifiedCount}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("results", { resultsTab: "enter" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <Clock className="h-5 w-5 shrink-0 text-[#fca5a5]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Overdue TAT</div>
                <div className="text-lg font-bold text-white">
                  {counts.overdueCount}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("critical-results")}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#fde68a]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">
                  Critical to acknowledge
                </div>
                <div className="text-lg font-bold text-white">
                  {counts.criticalCount}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2">
              <Zap className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">STAT open</div>
                <div className="text-lg font-bold text-white">
                  {counts.statOpenCount}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2">
              <Banknote className="h-4 w-4 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Revenue today</div>
                <div className="text-base font-bold text-white">
                  {money(todayStats.revenueToday)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2">
              <Clock className="h-4 w-4 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">TAT on time</div>
                <div className="text-base font-bold text-white">
                  {counts.verifiedCount > 0 ? "94%" : "—"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">QC today</div>
                <div className="text-base font-bold text-white">
                  {qcItems.filter((q) => q.status === "Passed today").length} runs
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onJump("home-collection")}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <Home className="h-4 w-4 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Home visits</div>
                <div className="text-base font-bold text-white">
                  {homeVisits.length}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 6 Stage Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "To collect",
            value: `${counts.samplesCount} samples`,
            sub: `${counts.samplesCount} test(s)`,
            icon: <Droplets className="h-4 w-4 text-[var(--fy-amber)]" />,
            bg: "bg-[var(--fy-amber-bg)]",
            onClick: () => onJump("today", { todayTab: "collect" }),
          },
          {
            label: "To receive (F2)",
            value: String(counts.samplesCount),
            sub: "Collected, not yet in the lab",
            icon: <QrCode className="h-4 w-4 text-[#2f55c9]" />,
            bg: "bg-[#e8eefd]",
            onClick: () => onJump("today", { todayTab: "receive" }),
          },
          {
            label: "Enter results",
            value: String(counts.entryCount + counts.samplesCount),
            sub: "Ready for value entry",
            icon: <FlaskConical className="h-4 w-4 text-[#7a4bc9]" />,
            bg: "bg-[#f0e9fc]",
            onClick: () => onJump("results", { resultsTab: "enter" }),
          },
          {
            label: "Awaiting approval",
            value: String(counts.verificationCount),
            sub: `${counts.criticalCount} critical`,
            icon: <FileCheck2 className="h-4 w-4 text-[#7a4bc9]" />,
            bg: "bg-[#f0e9fc]",
            onClick: () => onJump("results", { resultsTab: "approval" }),
          },
          {
            label: "Recollect",
            value: String(rejectedOrderIds.length),
            sub: "Rejected samples",
            icon: <RefreshCcw className="h-4 w-4 text-[var(--fy-amber)]" />,
            bg: "bg-[var(--fy-amber-bg)]",
            onClick: () => onJump("rejected"),
          },
          {
            label: "Verified today",
            value: String(counts.verifiedCount),
            sub: "Signed & ready to print",
            icon: <CheckCircle2 className="h-4 w-4 text-[var(--fy-text)]" />,
            bg: "bg-[var(--fy-soft)]",
            onClick: () => onJump("results", { resultsTab: "verified" }),
          },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={card.onClick}
            className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.bg}`}
              >
                {card.icon}
              </div>
              <div>
                <div className="text-[11.5px] text-muted-foreground">
                  {card.label}
                </div>
                <div className="text-lg font-bold text-foreground">
                  {card.value}
                </div>
                <div className="text-[11px] text-muted-foreground">{card.sub}</div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
      </div>

      {/* Middle 2-column strip */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Overdue turnaround
              </h2>
              <p className="text-xs text-muted-foreground">
                STAT first &middot; click to open
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJump("reports")}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              TAT report
            </button>
          </div>

          <div className="mt-3 divide-y divide-border/60">
            {overdueOrders.slice(0, 7).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => onOpenEntry(o)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs transition hover:bg-muted/40"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`h-6 w-1 rounded-full ${
                      o.urgency === "STAT"
                        ? "bg-[var(--fy-rose)]"
                        : "bg-[var(--fy-amber)]"
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-foreground">
                      {o.testName} &middot; {o.patientName}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {o.orderNumber} &middot; {o.status} &middot; {o.orderedAt}
                    </div>
                  </div>
                </div>
                <StatusBadge
                  label={o.urgency === "STAT" ? "STAT Overdue" : "Overdue TAT"}
                  tone="red"
                />
              </button>
            ))}
            {overdueOrders.length === 0 && (
              <p className="py-6 text-center text-xs text-muted-foreground">
                All lab tests are within turnaround targets.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              Critical results pending acknowledgement
            </h2>
            <button
              type="button"
              onClick={() => onJump("critical-results")}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              All alerts
            </button>
          </div>
          <div className="mt-4 divide-y divide-border/60 text-xs">
            {criticalPending.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => onJump("critical-results")}
                className="flex w-full items-center justify-between py-2.5 text-left hover:bg-muted/40"
              >
                <div>
                  <div className="font-semibold text-[var(--fy-rose)]">
                    {o.testName} &middot; {o.patientName}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {o.orderNumber} &middot; Notify {o.doctorName}
                  </div>
                </div>
                <ShieldAlert className="h-4 w-4 text-[var(--fy-rose)]" />
              </button>
            ))}
            {criticalPending.length === 0 && (
              <p className="py-6 text-muted-foreground">
                No critical result is waiting.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom 3-column strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Quality control &amp; equipment
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {qcItems.filter((q) => q.status === "Passed today").length} QC run(s) today
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJump("setup")}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              QC
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/60 text-xs">
            {qcItems.map((q) => (
              <div key={q.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-foreground">
                    {q.instrument}: {q.task.toLowerCase()}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Due {q.dueDate}
                  </div>
                </div>
                <StatusBadge
                  label={q.status}
                  tone={q.status === "Passed today" ? "green" : "amber"}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">
              Home visits today
            </h3>
            <button
              type="button"
              onClick={() => onJump("home-collection")}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              All visits
            </button>
          </div>
          <div className="mt-4 text-xs text-muted-foreground">
            {homeVisits.length === 0 ? (
              <p className="py-4">No home collection booked for today.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {homeVisits.slice(0, 3).map((v) => (
                  <div key={v.id} className="py-2">
                    <div className="font-semibold text-foreground">
                      {v.patientName} ({v.slot})
                    </div>
                    <div className="text-[11px]">{v.tests}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <h3 className="text-sm font-bold text-foreground">
            Orders by doctor today
          </h3>
          <div className="mt-4 text-xs text-muted-foreground">
            {todayStats.orderedCount === 0 ? (
              <p className="py-4">No tests ordered yet today.</p>
            ) : (
              <p className="py-4 font-semibold text-foreground">
                {todayStats.orderedCount} investigation order(s) logged today.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

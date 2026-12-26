"use client";

import React, { useMemo, useState } from "react";
import {
  BriefcaseMedical,
  Calendar,
  CheckCircle2,
  Hourglass,
  Inbox,
  IndianRupee,
  Receipt,
  Users,
} from "lucide-react";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { EmptyState } from "@/components/shared/empty-state";
import {
  FilterToolbar,
  type FilterPillOption,
} from "@/components/shared/filter-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { useReception } from "@/features/reception/hooks/use-reception";
import { filterOpdEncounters } from "@/features/reception/services/reception.service";
import type { QueuePillFilter } from "@/features/reception/types/reception.types";
import { getEncounterStatusTone } from "@/features/reception/utils/reception.utils";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { formatMoney } from "@/lib/utils";

export function OpdQueueTab() {
  const { config, encounters, updateEncounterStatus, collectEncounterPayment } = useReception();
  const [selectedDoctorId, setSelectedDoctorId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusPill, setStatusPill] = useState<QueuePillFilter>("active");

  const stats = useMemo(
    () => ({
      total: encounters.length,
      waiting: encounters.filter((e) => e.status === "waiting").length,
      consulting: encounters.filter((e) => e.status === "in-consultation").length,
      completed: encounters.filter((e) => e.status === "completed").length,
      unpaid: encounters.filter((e) => !e.paid && e.status !== "cancelled").length,
    }),
    [encounters]
  );

  const filteredEncounters = useMemo(
    () =>
      filterOpdEncounters({
        encounters,
        selectedDoctorId,
        statusPill,
        searchQuery,
      }),
    [encounters, searchQuery, selectedDoctorId, statusPill]
  );

  const kpiCards: MetricStripItem[] = [
    { id: "all", label: "Total", value: stats.total, icon: <Users className="h-4 w-4" />, onClick: () => setStatusPill("all") },
    { id: "waiting", label: "Waiting", value: stats.waiting, icon: <Hourglass className="h-4 w-4" />, onClick: () => setStatusPill("waiting") },
    { id: "in-consultation", label: "In consultation", value: stats.consulting, icon: <BriefcaseMedical className="h-4 w-4" />, onClick: () => setStatusPill("in-consultation") },
    { id: "completed", label: "Completed", value: stats.completed, icon: <CheckCircle2 className="h-4 w-4" />, onClick: () => setStatusPill("completed") },
    { id: "unpaid", label: "Unpaid", value: stats.unpaid, icon: <Receipt className="h-4 w-4" />, onClick: () => setStatusPill("all") },
  ];

  const doctorTabs = [
    { id: "all", name: "All doctors", count: encounters.length },
    ...DOCTORS_MASTER.map((d) => ({
      id: d.id,
      name: d.name,
      count: encounters.filter((e) => e.doctorId === d.id).length,
    })),
  ];

  const filterPills: FilterPillOption<QueuePillFilter>[] = [
    { id: "active", label: "Active queue" },
    { id: "waiting", label: "Waiting", dotColorClass: "bg-[var(--fy-amber)]" },
    { id: "in-consultation", label: "In Consultation", dotColorClass: "bg-blue-500" },
    { id: "completed", label: "Completed", dotColorClass: "bg-[var(--fy-600)]" },
    { id: "cancelled", label: "Cancelled", dotColorClass: "bg-[var(--fy-rose)]" },
    { id: "appointments", label: "Appointments", icon: <Calendar className="h-3.5 w-3.5" /> },
    { id: "all", label: "All" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="OPD Queue"
        subtitle="Today's encounters and tokens"
        actions={
          <div className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-[var(--fy-shadow)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
            <span>Today</span>
          </div>
        }
      />

      <MetricStrip items={kpiCards} />

      <div className="flex items-center gap-5 overflow-x-auto border-b border-border pb-0 text-xs">
        {doctorTabs.map((tab) => {
          const active = selectedDoctorId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedDoctorId(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 pb-2.5 font-semibold transition ${
                active
                  ? "border-[var(--fy-700)] text-[var(--fy-text)]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{tab.name}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? "fy-primary text-[#f2f8f4]" : "bg-card text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
        <FilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Name, UHID, mobile or token..."
          pills={filterPills}
          activePill={statusPill}
          onPillChange={setStatusPill}
        />
      </div>

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        {filteredEncounters.length === 0 ? (
          <EmptyState
            icon={<Inbox className="h-8 w-8 opacity-40" />}
            message="No encounters match these filters"
          />
        ) : (
          <div className="divide-y divide-border/70">
            {filteredEncounters.map((enc) => (
              <div key={enc.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-14 flex-col items-center justify-center rounded-2xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                    <span className="text-[10px] font-medium uppercase">Token</span>
                    <span className="text-xs font-bold">{enc.tokenNumber}</span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">{enc.patientName}</span>
                      <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                        {enc.uhid}
                      </span>
                      <StatusBadge
                        label={enc.status.replace("-", " ")}
                        tone={getEncounterStatusTone(enc.status)}
                      />
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {enc.ageGender} · {enc.doctorName} ({enc.department}) · Checked in at {enc.createdAtTime}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {enc.paid ? (
                    <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 font-semibold text-[var(--fy-text)]">
                      Paid {formatMoney(enc.fee, config.currencySymbol)} ({enc.paymentMode})
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => collectEncounterPayment(enc.id, "Cash")}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--fy-amber-bg)] px-3 py-1.5 font-semibold text-[var(--fy-amber)]"
                    >
                      <IndianRupee className="h-3 w-3" />
                      Collect {formatMoney(enc.fee, config.currencySymbol)}
                    </button>
                  )}

                  {enc.status === "waiting" && (
                    <button
                      type="button"
                      onClick={() => updateEncounterStatus(enc.id, "in-consultation")}
                      className="fy-primary rounded-full px-3.5 py-1.5 font-semibold"
                    >
                      Start consult
                    </button>
                  )}

                  {enc.status === "in-consultation" && (
                    <button
                      type="button"
                      onClick={() => updateEncounterStatus(enc.id, "completed")}
                      className="fy-primary rounded-full px-3.5 py-1.5 font-semibold"
                    >
                      Complete
                    </button>
                  )}

                  {(enc.status === "waiting" || enc.status === "in-consultation") && (
                    <button
                      type="button"
                      onClick={() => updateEncounterStatus(enc.id, "cancelled")}
                      className="rounded-full bg-muted px-3 py-1.5 font-semibold text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

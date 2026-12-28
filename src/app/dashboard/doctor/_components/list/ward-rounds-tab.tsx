"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  ClipboardCheck,
  FileText,
} from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useDoctor } from "@/features/doctor/hooks/use-doctor";
import { filterWardPatients } from "@/features/doctor/services/doctor.service";
import type { WardFilterMode } from "@/features/doctor/types/doctor.types";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { DISPLAY_FULL_DATE } from "@/lib/date-utils";
import type { WardPatientRecord } from "@/types/hms.types";

export function WardRoundsTab({
  doctorFilterId,
  onDoctorFilterChange,
  onOpenChart,
  onToast,
}: {
  doctorFilterId: string;
  onDoctorFilterChange: (id: string) => void;
  onOpenChart: (wp: WardPatientRecord) => void;
  onToast: (msg: string) => void;
}) {
  const { wardPatients, markWardPatientVisited } = useDoctor();
  const [filterMode, setFilterMode] = useState<WardFilterMode>("my");

  const selectedDoc =
    doctorFilterId === "all"
      ? null
      : DOCTORS_MASTER.find((d) => d.id === doctorFilterId) ?? null;

  const summary = useMemo(
    () =>
      filterWardPatients({
        wardPatients,
        doctorFilterId,
        doctors: DOCTORS_MASTER,
        mode: filterMode,
      }),
    [doctorFilterId, filterMode, wardPatients]
  );

  const progressPct =
    summary.scoped.length > 0
      ? Math.round((summary.seenCount / summary.scoped.length) * 100)
      : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Ward Rounds"
        subtitle={
          selectedDoc
            ? `${selectedDoc.name} · ${selectedDoc.department} · ${DISPLAY_FULL_DATE}`
            : `All in-patients · ${DISPLAY_FULL_DATE}`
        }
        actions={
          <div className="w-64">
            <SelectField
              label="Viewing doctor"
              value={doctorFilterId}
              placeholder=""
              onChange={(val) => {
                onDoctorFilterChange(val);
                setFilterMode(val === "all" ? "all" : "my");
              }}
              options={[
                { value: "all", label: "All doctors" },
                ...DOCTORS_MASTER.map((d) => ({
                  value: d.id,
                  label: `${d.name} (${d.department})`,
                })),
              ]}
            />
          </div>
        }
      />

      {/* Dark Progress Banner */}
      <div className="fy-hero relative overflow-hidden rounded-[22px] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xl font-bold leading-tight">
              {summary.remainingCount} patient{summary.remainingCount === 1 ? "" : "s"} still to see
            </div>
            <p className="mt-1 text-xs text-white/80">
              {selectedDoc ? "Your admitted patients" : "Every in-patient in the hospital"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "In-patients", value: summary.scoped.length, danger: false },
              { label: "Seen today", value: summary.seenCount, danger: false },
              { label: "New reports", value: summary.newReportsCount, danger: false },
              {
                label: "Vitals alerts",
                value: summary.vitalsAlertsCount,
                danger: summary.vitalsAlertsCount > 0,
              },
            ].map((tile) => (
              <div
                key={tile.label}
                className={`rounded-2xl px-3.5 py-2.5 backdrop-blur-xs ${
                  tile.danger ? "bg-[#c23b3b]/80 text-white" : "bg-white/15 text-white"
                }`}
              >
                <div className="text-lg font-bold leading-tight">{tile.value}</div>
                <div className="text-[11px] text-white/85">{tile.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-white/80">
            <span>Today&apos;s round</span>
            <span>
              {summary.seenCount} of {summary.scoped.length} seen
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-[#b3f6ff] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {selectedDoc ? (
          <>
            {(
              [
                { id: "my", label: "My patients", count: summary.myCount },
                { id: "dept", label: selectedDoc.department, count: summary.deptCount },
                { id: "all", label: "All in-patients", count: summary.allCount },
              ] as const
            ).map((chip) => {
              const active = filterMode === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilterMode(chip.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "fy-primary text-[#f2f8f4]"
                      : "bg-card text-muted-foreground shadow-[var(--fy-shadow)] hover:text-foreground"
                  }`}
                >
                  <span>{chip.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-muted text-foreground"
                    }`}
                  >
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full fy-primary px-3.5 py-1.5 text-xs font-semibold">
            <span>All in-patients</span>
            <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
              {summary.allCount}
            </span>
          </span>
        )}
      </div>

      {/* Patient Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-foreground">
          To see today ({summary.scoped.length})
        </h3>

        {summary.scoped.length === 0 ? (
          <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)]">
            <EmptyState
              icon={<BedDouble className="h-8 w-8 opacity-40" />}
              message="No in-patients match this filter."
            />
          </div>
        ) : (
          summary.scoped.map((wp) => {
            const latestVital = wp.vitalsTrend[0];
            return (
              <div
                key={wp.id}
                className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                      <span className="text-[10px] font-semibold uppercase">Bed</span>
                      <span className="text-xs font-bold">{wp.bed}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-foreground">
                          {wp.patientName}
                        </span>
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                          {wp.ward}
                        </span>
                        <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                          Day {wp.dayNumber}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {wp.ageYears}Y · {wp.gender} · {wp.uhid} · {wp.doctorName}
                      </div>
                      <div className="mt-1 text-xs font-medium text-foreground">
                        {wp.admissionReason}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={wp.seenToday ? "Seen today" : "Round pending"}
                      tone={wp.seenToday ? "green" : "amber"}
                    />
                    <StatusBadge
                      label={wp.assignedNurse ?? "No nurse assigned"}
                      tone="slate"
                    />
                  </div>
                </div>

                {latestVital ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted px-4 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-foreground">
                      <span className="font-semibold">BP {latestVital.bp}</span>
                      <span>P {latestVital.pulse}</span>
                      <span>T {latestVital.temp}</span>
                      <span>SpO₂ {latestVital.spo2}</span>
                      <span>RR {latestVital.rr}</span>
                      <span className="text-muted-foreground">
                        ({latestVital.time} · {latestVital.by})
                      </span>
                    </div>
                    {latestVital.alertText && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--fy-rose-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--fy-rose)]">
                        <AlertTriangle className="h-3 w-3" />
                        {latestVital.alertText}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl bg-muted px-4 py-2.5 text-xs text-muted-foreground">
                    No vitals recorded yet
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => onOpenChart(wp)}>
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open chart</span>
                  </Button>
                  {!wp.seenToday && (
                    <Button
                      size="sm"
                      onClick={() => {
                        markWardPatientVisited(wp.id, wp.doctorId);
                        onToast(`Marked ${wp.patientName} as visited`);
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark visited</span>
                    </Button>
                  )}
                  {wp.seenToday && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--fy-text)]">
                      <ClipboardCheck className="h-4 w-4" />
                      Visited today
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

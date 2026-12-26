"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseMedical,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Hourglass,
  Play,
  Users,
} from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { useDoctor } from "@/features/doctor/hooks/use-doctor";
import {
  computeDoctorQueueMetrics,
  filterDoctorQueue,
} from "@/features/doctor/services/doctor.service";
import type { DoctorQueueFilter } from "@/features/doctor/types/doctor.types";
import { getEncounterStatusTone } from "@/features/reception/utils/reception.utils";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { TODAY_ISO, TOMORROW_ISO } from "@/lib/date-utils";
import { makeInitials } from "@/lib/utils";
import type { OpdEncounterRecord } from "@/types/hms.types";

export function MyQueueTab({
  selectedDoctorId,
  onSelectDoctorId,
  onOpenConsultation,
}: {
  selectedDoctorId: string;
  onSelectDoctorId: (id: string) => void;
  onOpenConsultation: (enc: OpdEncounterRecord) => void;
}) {
  const { encounters, appointments } = useDoctor();
  const [queueFilter, setQueueFilter] = useState<DoctorQueueFilter>("pending");
  const [apptDay, setApptDay] = useState<"today" | "tomorrow">("today");
  const [apptFilter, setApptFilter] = useState<"yet" | "all">("yet");

  const activeDoc =
    DOCTORS_MASTER.find((d) => d.id === selectedDoctorId) ?? DOCTORS_MASTER[0];

  const metrics = useMemo(
    () =>
      computeDoctorQueueMetrics({
        doctorId: selectedDoctorId,
        encounters,
        appointments,
        todayIso: TODAY_ISO,
      }),
    [appointments, encounters, selectedDoctorId]
  );

  const visibleQueue = useMemo(
    () => filterDoctorQueue(metrics.allEncounters, queueFilter),
    [metrics.allEncounters, queueFilter]
  );

  const docAppointments = useMemo(
    () => appointments.filter((a) => a.doctorId === selectedDoctorId),
    [appointments, selectedDoctorId]
  );

  const todayAppts = docAppointments.filter((a) => a.date === TODAY_ISO);
  const tomorrowAppts = docAppointments.filter((a) => a.date === TOMORROW_ISO);
  const dayAppts = apptDay === "today" ? todayAppts : tomorrowAppts;
  const yetToArriveToday = todayAppts.filter(
    (a) => a.status === "booked" || a.status === "confirmed"
  ).length;
  const checkedInToday = todayAppts.filter(
    (a) =>
      a.status === "checked-in" ||
      a.status === "waiting" ||
      a.status === "in-consultation" ||
      a.status === "completed"
  ).length;
  const visibleAppts =
    apptDay === "today" && apptFilter === "yet"
      ? dayAppts.filter((a) => a.status === "booked" || a.status === "confirmed")
      : dayAppts;

  const metricItems: MetricStripItem[] = [
    {
      id: "waiting",
      label: "Waiting",
      value: metrics.waiting.length,
      icon: <Hourglass className="h-4 w-4 text-[var(--fy-amber)]" />,
      onClick: () => setQueueFilter("pending"),
    },
    {
      id: "consulting",
      label: "In consultation",
      value: metrics.consulting.length,
      icon: <BriefcaseMedical className="h-4 w-4 text-violet-500" />,
      onClick: () => setQueueFilter("pending"),
    },
    {
      id: "completed",
      label: "Completed",
      value: metrics.completed.length,
      icon: <CheckCircle2 className="h-4 w-4 text-[var(--fy-text)]" />,
      onClick: () => setQueueFilter("completed"),
    },
    {
      id: "total",
      label: "Total today",
      value: metrics.totalToday,
      icon: <Users className="h-4 w-4" />,
      onClick: () => setQueueFilter("all"),
    },
    {
      id: "appts",
      label: "Appointments to come",
      value: metrics.appointmentsToCome,
      icon: <Calendar className="h-4 w-4 text-violet-500" />,
    },
    ...(metrics.avgConsultMinutes !== null
      ? [
          {
            id: "avg",
            label: "Avg. consult",
            value: `${metrics.avgConsultMinutes} min`,
            icon: <Clock className="h-4 w-4" />,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Doctor Queue"
        subtitle={`${activeDoc.name} · ${activeDoc.department}`}
        actions={
          <div className="w-60">
            <SelectField
              label="Viewing doctor"
              value={selectedDoctorId}
              placeholder=""
              onChange={onSelectDoctorId}
              options={DOCTORS_MASTER.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.department})`,
              }))}
            />
          </div>
        }
      />

      <MetricStrip items={metricItems} />

      {/* Hero Next Patient / In Consultation Banner */}
      {metrics.heroEncounter && (
        <div className="fy-hero relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[22px] p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/15 text-center text-white backdrop-blur-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                Token
              </span>
              <span className="text-lg font-bold leading-tight">
                {metrics.heroEncounter.tokenNumber.replace(/^T-/, "")}
              </span>
            </div>

            <div className="min-w-0 text-white">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#b9e6cb]">
                {metrics.heroState === "consulting" ? "In consultation" : "Next patient"}
              </div>
              <div className="mt-0.5 text-lg font-bold leading-tight">
                {metrics.heroEncounter.patientName}
              </div>
              <div className="mt-0.5 text-xs text-white/85">
                {metrics.heroEncounter.uhid} · {metrics.heroEncounter.ageGender} ·{" "}
                {metrics.heroEncounter.source === "walk-in" ? "New" : "Appointment"}
              </div>
              {metrics.heroEncounter.complaint && (
                <div className="mt-1 text-xs italic text-[#cdeedb]">
                  &ldquo;{metrics.heroEncounter.complaint}&rdquo;
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenConsultation(metrics.heroEncounter!)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f1f8f3] px-5 text-xs font-bold text-[var(--fy-950)] shadow-sm transition hover:bg-white"
          >
            {metrics.heroState === "consulting" ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Resume consultation</span>
              </>
            ) : (
              <>
                <span>Start consultation</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Queue List Card */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "pending", label: "Pending", count: metrics.pending.length },
              { id: "completed", label: "Completed", count: metrics.completed.length },
              { id: "all", label: "All", count: metrics.allEncounters.length },
            ] as const
          ).map((pill) => {
            const active = queueFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setQueueFilter(pill.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "fy-primary text-[#f2f8f4]"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-card text-foreground"
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          {visibleQueue.length === 0 ? (
            <EmptyState
              icon={
                queueFilter === "pending" ? (
                  <CheckCircle2 className="h-8 w-8 text-[var(--fy-text)] opacity-60" />
                ) : (
                  <Users className="h-8 w-8 opacity-40" />
                )
              }
              message={
                queueFilter === "pending"
                  ? "No patients pending. Well done!"
                  : "Nothing here yet"
              }
            />
          ) : (
            <div className="divide-y divide-border/70">
              {visibleQueue.map((enc) => (
                <button
                  key={enc.id}
                  type="button"
                  onClick={() => onOpenConsultation(enc)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3.5 text-left transition hover:bg-muted/70"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-xs font-bold text-[var(--fy-text)]">
                      {enc.tokenNumber}
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#cdeccf] text-xs font-bold text-[#131a15]">
                      {makeInitials(enc.patientName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-foreground">
                          {enc.patientName}
                        </span>
                        <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--fy-text)]">
                          {enc.uhid}
                        </span>
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {enc.ageGender} · {enc.visitNumber} · {enc.createdAtTime}
                        {enc.complaint ? ` · ${enc.complaint}` : ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <StatusBadge
                      label={
                        enc.status === "in-consultation"
                          ? "In Consultation"
                          : enc.status === "completed"
                          ? "Completed"
                          : "Waiting"
                      }
                      tone={getEncounterStatusTone(enc.status)}
                    />
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Appointments Card */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[17px] font-medium tracking-[-0.02em] text-foreground">
                Appointments · {activeDoc.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {apptDay === "today"
                  ? `${yetToArriveToday} yet to arrive · ${checkedInToday} checked in`
                  : `${tomorrowAppts.length} booked for tomorrow`}
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-full bg-muted p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setApptDay("today")}
              className={`rounded-full px-3 py-1 transition ${
                apptDay === "today"
                  ? "fy-primary text-[#f2f8f4]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Today {todayAppts.length}
            </button>
            <button
              type="button"
              onClick={() => setApptDay("tomorrow")}
              className={`rounded-full px-3 py-1 transition ${
                apptDay === "tomorrow"
                  ? "fy-primary text-[#f2f8f4]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Tomorrow {tomorrowAppts.length}
            </button>
          </div>
        </div>

        {apptDay === "today" && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setApptFilter("yet")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                apptFilter === "yet"
                  ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              Yet to arrive{" "}
              {todayAppts.filter((a) => a.status === "booked" || a.status === "confirmed").length}
            </button>
            <button
              type="button"
              onClick={() => setApptFilter("all")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                apptFilter === "all"
                  ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All today {todayAppts.length}
            </button>
          </div>
        )}

        <div className="mt-4">
          {visibleAppts.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-7 w-7 opacity-50" />}
              message={
                apptDay === "today"
                  ? "No appointments today."
                  : "No appointments booked for tomorrow."
              }
            />
          ) : (
            <div className="divide-y divide-border/70">
              {visibleAppts.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                  <div>
                    <div className="font-semibold text-foreground">
                      {a.timeSlot} · {a.patientName}{" "}
                      <span className="text-muted-foreground">({a.uhid})</span>
                    </div>
                    <div className="text-muted-foreground">{a.reason ?? "Scheduled OPD visit"}</div>
                  </div>
                  <StatusBadge label={a.status} tone="blue" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

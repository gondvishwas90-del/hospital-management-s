"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ClipboardCheck,
  FileText,
  HeartPulse,
  Printer,
  Search,
  Send,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import {
  collectAllWardIndents,
  filterWardPatientsSearch,
} from "@/features/ipd/services/ipd.service";
import type { NursingSubTab } from "@/features/ipd/types/ipd.types";
import { ROSTER_DAYS } from "@/lib/data/hms-seed";
import { DISPLAY_FULL_DATE } from "@/lib/date-utils";
import type { WardPatientRecord } from "@/types/hms.types";

export function NursingStationTab({
  onOpenRecord,
  onOpenVitalsVisit,
  onOpenIndent,
  onToast,
}: {
  onOpenRecord: (wp: WardPatientRecord) => void;
  onOpenVitalsVisit: (wp: WardPatientRecord) => void;
  onOpenIndent: (wp: WardPatientRecord) => void;
  onToast: (msg: string) => void;
}) {
  const { wardPatients, nurses, cancelWardIndent } = useIpd();
  const [subTab, setSubTab] = useState<NursingSubTab>("patients");
  const [searchQuery, setSearchQuery] = useState("");

  const activePatients = useMemo(
    () => wardPatients.filter((w) => w.status === "Active"),
    [wardPatients]
  );

  const filteredPatients = useMemo(
    () => filterWardPatientsSearch(activePatients, searchQuery),
    [activePatients, searchQuery]
  );

  const todayKey = ROSTER_DAYS[3].key; // 2026-12-24
  const nursesOnDayShift = nurses.filter((n) => n.weeklyShift[todayKey] === "Day").length;
  const withoutNurse = activePatients.filter((w) => !w.assignedNurse).length;
  const vitalsDueCount = activePatients.filter((w) => w.vitalsDue).length;
  const toVisitCount = activePatients.filter((w) => !w.seenToday).length;

  const roundsToday = useMemo(() => {
    return activePatients.flatMap((wp) =>
      wp.roundsToday.map((r) => ({
        ...r,
        patientName: wp.patientName,
        bed: wp.bed,
        ward: wp.ward,
      }))
    );
  }, [activePatients]);

  const allIndents = useMemo(
    () => collectAllWardIndents(activePatients),
    [activePatients]
  );
  const openIndentsCount = allIndents.filter((i) => i.status !== "Cancelled").length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nursing Station"
        subtitle={`${DISPLAY_FULL_DATE} · vitals due every 4 hours`}
      />

      {/* Shift Hero Banner */}
      <div className="fy-hero relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[22px] p-5 text-white">
        <div>
          <div className="text-lg font-bold leading-tight">
            Day shift · 8 AM – 8 PM
          </div>
          <p className="mt-1 text-xs text-white/85">
            {nursesOnDayShift} nurse(s) on duty · {activePatients.length} in-patients ·{" "}
            {withoutNurse} without a nurse
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "In-patients", value: activePatients.length },
            { label: "Vitals due", value: vitalsDueCount },
            { label: "To visit", value: toVisitCount },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-2xl bg-white/15 px-3.5 py-2 text-center backdrop-blur-xs"
            >
              <div className="text-lg font-bold leading-tight">{c.value}</div>
              <div className="text-[11px] text-white/80">{c.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "patients", label: "All in-patients", count: activePatients.length },
            { id: "rounds", label: "Rounds today", count: roundsToday.length },
            { id: "indents", label: "Ward indents", count: openIndentsCount },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                active
                  ? "fy-primary text-[#f2f8f4]"
                  : "bg-card text-muted-foreground shadow-[var(--fy-shadow)] hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? "bg-white/20 text-white" : "bg-muted text-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {subTab === "patients" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-full bg-card px-4 py-2.5 shadow-[var(--fy-shadow)] focus-within:ring-2 focus-within:ring-[var(--fy-600)]">
            <Search className="h-4 w-4 text-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find a patient by name, UHID, bed or admission no."
              className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-[var(--fy-faint)]"
            />
          </div>

          <div className="space-y-3">
            {filteredPatients.map((wp) => {
              const latest = wp.vitalsTrend[0];
              return (
                <div
                  key={wp.id}
                  className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                        <span className="text-[10px] font-semibold uppercase">Bed</span>
                        <span className="text-xs font-bold">{wp.bed}</span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-foreground">
                            {wp.patientName}
                          </span>
                          <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                            Day {wp.dayNumber}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {wp.ageYears}Y · {wp.gender} · {wp.uhid} · {wp.ward} · {wp.doctorName}
                        </div>
                        <div className="mt-1 text-xs font-medium text-foreground">
                          {wp.admissionReason}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {wp.vitalsDue && <StatusBadge label="Vitals due" tone="amber" />}
                      {!wp.seenToday && (
                        <StatusBadge label="Not visited this shift" tone="slate" />
                      )}
                      {wp.seenToday && <StatusBadge label="Visited" tone="green" />}
                    </div>
                  </div>

                  {latest ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted px-4 py-2 text-xs">
                      <div className="flex flex-wrap gap-3 text-foreground">
                        <span className="font-semibold">BP {latest.bp}</span>
                        <span>P {latest.pulse}</span>
                        <span>T {latest.temp}</span>
                        <span>SpO₂ {latest.spo2}</span>
                        <span>RR {latest.rr}</span>
                      </div>
                      {latest.alertText && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--fy-rose-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--fy-rose)]">
                          <AlertTriangle className="h-3 w-3" />
                          {latest.alertText}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-2xl bg-muted px-4 py-2 text-xs text-muted-foreground">
                      No vitals recorded yet
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => onOpenRecord(wp)}>
                      <FileText className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => onOpenIndent(wp)}>
                      <Send className="h-3.5 w-3.5" />
                      <span>Send indent</span>
                    </Button>
                    <Button size="sm" onClick={() => onOpenVitalsVisit(wp)}>
                      <HeartPulse className="h-3.5 w-3.5" />
                      <span>Vitals &amp; visit</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : subTab === "rounds" ? (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {roundsToday.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-8 w-8 opacity-40" />}
              message="No visits recorded today — each Mark visited by a nurse or doctor appears here with its time."
            />
          ) : (
            <div className="divide-y divide-border/70">
              {roundsToday.map((r) => (
                <div key={r.id} className="py-3 text-xs">
                  <div className="font-bold text-foreground">
                    {r.patientName} · {r.ward} Bed {r.bed}
                  </div>
                  <div className="mt-0.5 text-muted-foreground">
                    {r.doctorName} · {r.timestamp}
                  </div>
                  <div className="mt-1 text-foreground">{r.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-foreground">My ward indents</h3>
            <p className="text-xs text-muted-foreground">
              {openIndentsCount} open · issued today and returns waiting are shown too
            </p>
          </div>
          {allIndents.length === 0 ? (
            <EmptyState
              icon={<Send className="h-8 w-8 opacity-40" />}
              message="No ward indents sent yet."
            />
          ) : (
            <div className="space-y-3">
              {allIndents.map((ind) => (
                <div
                  key={ind.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">
                        {ind.indentNumber ?? ind.id}
                      </span>
                      <StatusBadge
                        label={ind.status ?? "Sent"}
                        tone={ind.status === "Cancelled" ? "red" : "blue"}
                      />
                    </div>
                    <div className="mt-0.5 text-muted-foreground">
                      {ind.patientName} · {ind.ward} · Bed {ind.bed} · {ind.sentAt} by{" "}
                      {ind.by} · to Pharmacy
                    </div>
                    <div className="mt-1 font-semibold text-foreground">
                      {ind.medicineName} · Issued {ind.issuedQty ?? 0} of {ind.qty ?? 1}{" "}
                      {ind.unit ?? "Strip"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        window.print();
                        onToast(`Preparing indent slip ${ind.indentNumber ?? ""}`);
                      }}
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print slip</span>
                    </Button>
                    {ind.status !== "Cancelled" && (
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
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

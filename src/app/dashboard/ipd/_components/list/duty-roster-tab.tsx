"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ClipboardCheck,
  Copy,
  UserCheck,
  Users,
  UserX,
  Wand2,
} from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import type { RosterSubTab } from "@/features/ipd/types/ipd.types";
import { ROSTER_DAYS } from "@/lib/data/hms-seed";
import type { NurseShiftType } from "@/types/hms.types";

const NEXT_SHIFT: Record<NurseShiftType, NurseShiftType> = {
  Off: "Day",
  Day: "Night",
  Night: "Off",
};

export function DutyRosterTab({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const {
    nurses,
    wardPatients,
    updateNurseShift,
    copyPreviousWeekRoster,
    assignNurseToPatient,
    autoAssignNurses,
  } = useIpd();

  const [subTab, setSubTab] = useState<RosterSubTab>("roster");
  const [selectedDayKey, setSelectedDayKey] = useState(ROSTER_DAYS[3].key);
  const [selectedShift, setSelectedShift] = useState<"Day" | "Night">("Day");

  const activePatients = wardPatients.filter((w) => w.status === "Active");
  const onDutyTodayCount = nurses.filter(
    (n) => n.weeklyShift[selectedDayKey] === selectedShift
  ).length;
  const withoutNurseCount = activePatients.filter((w) => !w.assignedNurse).length;
  const roundsToday = activePatients.flatMap((wp) =>
    wp.roundsToday.map((r) => ({
      ...r,
      patientName: wp.patientName,
      ward: wp.ward,
      bed: wp.bed,
    }))
  );

  const metricItems: MetricStripItem[] = [
    {
      id: "nurses",
      label: "Nurses",
      value: nurses.length,
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "onduty",
      label: `On duty (${selectedShift})`,
      value: onDutyTodayCount,
      icon: <UserCheck className="h-4 w-4 text-[var(--fy-text)]" />,
    },
    {
      id: "unassigned",
      label: "Without a nurse now",
      value: withoutNurseCount,
      icon: <UserX className="h-4 w-4 text-[var(--fy-amber)]" />,
    },
    {
      id: "inpatients",
      label: "In-patients",
      value: activePatients.length,
      icon: <ClipboardCheck className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nurse Duty Roster"
        subtitle="Set each nurse's Day / Night duty, then give in-patients to the nurses on duty."
      />

      <MetricStrip items={metricItems} />

      <div className="flex flex-wrap gap-1.5 rounded-full bg-card p-1 shadow-[var(--fy-shadow)] w-fit">
        {(
          [
            { id: "roster", label: "Duty roster" },
            { id: "assignment", label: "Patient assignment" },
            { id: "rounds", label: `Rounds today (${roundsToday.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              subTab === t.id
                ? "fy-primary text-[#f2f8f4]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "roster" ? (
        <div className="space-y-4 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                THIS WEEK · 21 Dec – 27 Dec 2026
              </h3>
              <p className="text-xs text-muted-foreground">
                Tap any cell to cycle Day → Night → Off
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                copyPreviousWeekRoster();
                onToast("Copied previous week duty schedule");
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy last week</span>
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-semibold uppercase text-muted-foreground">
                  <th className="py-2.5 pr-4">Nurse</th>
                  {ROSTER_DAYS.map((d) => (
                    <th key={d.key} className="py-2.5 text-center">
                      <div>{d.shortLabel}</div>
                      <div className="text-[10px] font-normal">{d.dateLabel}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {nurses.map((n) => (
                  <tr key={n.id}>
                    <td className="py-3 pr-4">
                      <div className="font-bold text-foreground">{n.name}</div>
                      <div className="text-[11px] text-muted-foreground">{n.wardScope}</div>
                    </td>
                    {ROSTER_DAYS.map((d) => {
                      const shift = n.weeklyShift[d.key] ?? "Off";
                      return (
                        <td key={d.key} className="py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              updateNurseShift(n.id, d.key, NEXT_SHIFT[shift])
                            }
                            className={`min-w-[66px] rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                              shift === "Day"
                                ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                                : shift === "Night"
                                ? "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {shift}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground">
                  <td className="py-2.5 pr-4 uppercase">On duty</td>
                  {ROSTER_DAYS.map((d) => {
                    const dayN = nurses.filter((n) => n.weeklyShift[d.key] === "Day").length;
                    const nightN = nurses.filter((n) => n.weeklyShift[d.key] === "Night").length;
                    return (
                      <td key={d.key} className="py-2.5 text-center">
                        D:{dayN} · N:{nightN}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : subTab === "assignment" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-full bg-card p-1 text-xs font-semibold shadow-[var(--fy-shadow)]">
                {[
                  { key: ROSTER_DAYS[3].key, label: "Today" },
                  { key: ROSTER_DAYS[4].key, label: "Tomorrow" },
                ].map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setSelectedDayKey(d.key)}
                    className={`rounded-full px-3.5 py-1 transition ${
                      selectedDayKey === d.key
                        ? "fy-primary text-[#f2f8f4]"
                        : "text-muted-foreground"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-full bg-card p-1 text-xs font-semibold shadow-[var(--fy-shadow)]">
                {(["Day", "Night"] as const).map((sh) => (
                  <button
                    key={sh}
                    type="button"
                    onClick={() => setSelectedShift(sh)}
                    className={`rounded-full px-3.5 py-1 transition ${
                      selectedShift === sh
                        ? "fy-primary text-[#f2f8f4]"
                        : "text-muted-foreground"
                    }`}
                  >
                    {sh}
                  </button>
                ))}
              </div>
            </div>

            <Button
              size="sm"
              onClick={() => {
                const count = autoAssignNurses(selectedDayKey, selectedShift);
                onToast(
                  count > 0
                    ? `Auto-assigned ${count} patient(s) to ${selectedShift} shift nurse(s)`
                    : `No nurse on ${selectedShift} duty — update the roster first`
                );
              }}
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Auto-assign</span>
            </Button>
          </div>

          {onDutyTodayCount === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--fy-amber-bg)] p-4 text-xs text-[var(--fy-amber)]">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <div className="font-bold">
                    Nurses on duty · {selectedShift} shift
                  </div>
                  <div>
                    No nurse is on the {selectedShift} shift for this date. Put nurses on duty in
                    the roster first; then patients can be given to them.
                  </div>
                </div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setSubTab("roster")}>
                Open roster
              </Button>
            </div>
          )}

          <div className="divide-y divide-border/70 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            {activePatients.map((wp) => (
              <div
                key={wp.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-foreground">
                    Bed {wp.bed} · {wp.patientName}{" "}
                    <span className="text-muted-foreground">({wp.uhid})</span>
                  </div>
                  <div className="text-muted-foreground">
                    {wp.ward} · {wp.doctorName}
                  </div>
                </div>

                <div className="w-56">
                  <SelectField
                    value={wp.assignedNurse ?? ""}
                    placeholder="Unassigned"
                    onChange={(val) => {
                      assignNurseToPatient(wp.id, val);
                      onToast(
                        val
                          ? `Assigned ${val} to ${wp.patientName}`
                          : `Unassigned nurse from ${wp.patientName}`
                      );
                    }}
                    options={nurses.map((n) => n.name)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {roundsToday.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-8 w-8 opacity-40" />}
              message="No visits recorded today."
            />
          ) : (
            <div className="divide-y divide-border/70">
              {roundsToday.map((r) => (
                <div key={r.id} className="py-3 text-xs">
                  <div className="font-bold text-foreground">
                    {r.patientName} · {r.ward} Bed {r.bed}
                  </div>
                  <div className="text-muted-foreground">
                    {r.doctorName} · {r.timestamp}
                  </div>
                  <div className="mt-1 text-foreground">{r.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

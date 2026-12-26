"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  HeartPulse,
  Send,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { FormSection } from "@/components/forms/form-fields";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import type { WardPatientRecord, WardVitalReading } from "@/types/hms.types";

export function VitalsVisitView({
  wardPatient,
  onBack,
  onOpenFullRecord,
  onOpenIndent,
  onToast,
}: {
  wardPatient: WardPatientRecord;
  onBack: () => void;
  onOpenFullRecord: () => void;
  onOpenIndent: () => void;
  onToast: (msg: string) => void;
}) {
  const { recordWardVitalsAndVisit } = useIpd();
  const [bp, setBp] = useState("");
  const [pulse, setPulse] = useState("");
  const [temp, setTemp] = useState("");
  const [spo2, setSpo2] = useState("");
  const [rr, setRr] = useState("");
  const [intake, setIntake] = useState("");
  const [output, setOutput] = useState("");
  const [note, setNote] = useState("");

  const vitalsColumns: AppTableColumn<WardVitalReading>[] = [
    { key: "time", header: "Time", render: (v) => <span className="font-semibold">{v.time}</span> },
    { key: "bp", header: "BP", render: (v) => v.bp },
    { key: "pulse", header: "Pulse", render: (v) => v.pulse },
    { key: "temp", header: "Temp", render: (v) => v.temp },
    { key: "spo2", header: "SpO₂", render: (v) => v.spo2 },
    { key: "rr", header: "RR", render: (v) => v.rr },
    { key: "io", header: "I / O", render: (v) => v.io },
    { key: "by", header: "By", render: (v) => v.by },
  ];

  const inputCls = "border-border bg-muted text-foreground";

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full bg-card p-2 text-foreground shadow-2xs hover:bg-[var(--fy-soft)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-foreground">{wardPatient.patientName}</h2>
            <p className="text-xs text-muted-foreground">
              {wardPatient.ward} · Bed {wardPatient.bed} · {wardPatient.ipdNumber} · Day{" "}
              {wardPatient.dayNumber}
            </p>
          </div>
        </div>
        {wardPatient.vitalsDue && <StatusBadge label="Due now" tone="amber" />}
      </div>

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Vitals trend" icon={<HeartPulse className="h-4 w-4" />}>
          <AppTable
            data={wardPatient.vitalsTrend}
            columns={vitalsColumns}
            rowKey={(v) => v.id}
            minWidthClass="min-w-[640px]"
            emptyMessage="No vitals recorded yet."
          />
        </FormSection>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <FormSection title="Rounds today" icon={<ClipboardList className="h-4 w-4" />}>
            {wardPatient.roundsToday.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-6 w-6 opacity-40" />}
                message="Nobody has recorded a visit today"
              />
            ) : (
              <div className="space-y-2 text-xs">
                {wardPatient.roundsToday.map((r) => (
                  <div key={r.id} className="rounded-xl bg-muted p-3">
                    <div className="font-semibold">
                      {r.doctorName} · {r.timestamp}
                    </div>
                    <div className="text-muted-foreground">{r.note}</div>
                  </div>
                ))}
              </div>
            )}
          </FormSection>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <FormSection title="Recent notes" icon={<FileCheck2 className="h-4 w-4" />}>
            {wardPatient.recentNotes.length === 0 ? (
              <EmptyState
                icon={<FileCheck2 className="h-6 w-6 opacity-40" />}
                message="No notes yet"
              />
            ) : (
              <div className="space-y-2 text-xs">
                {wardPatient.recentNotes.map((n) => (
                  <div key={n.id} className="rounded-xl bg-muted p-3">
                    <div className="font-semibold">
                      {n.doctorName} · {n.timestamp}
                    </div>
                    <div className="text-muted-foreground">{n.note}</div>
                  </div>
                ))}
              </div>
            )}
          </FormSection>
        </div>
      </div>

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Record vitals & visit" icon={<HeartPulse className="h-4 w-4" />}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            <Input className={inputCls} value={bp} onChange={(e) => setBp(e.target.value)} placeholder="BP (120/80)" />
            <Input className={inputCls} value={pulse} onChange={(e) => setPulse(e.target.value)} placeholder="Pulse" />
            <Input className={inputCls} value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="Temp °F" />
            <Input className={inputCls} value={spo2} onChange={(e) => setSpo2(e.target.value)} placeholder="SpO₂ %" />
            <Input className={inputCls} value={rr} onChange={(e) => setRr(e.target.value)} placeholder="Resp. rate" />
            <Input className={inputCls} value={intake} onChange={(e) => setIntake(e.target.value)} placeholder="Intake ml" />
            <Input className={inputCls} value={output} onChange={(e) => setOutput(e.target.value)} placeholder="Output ml" />
          </div>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nursing note (optional)"
            className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none"
          />
        </FormSection>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 flex flex-wrap items-center justify-end gap-2.5 border-t border-border bg-card/95 px-6 py-3 backdrop-blur-xs">
        <Button variant="secondary" size="sm" onClick={onOpenFullRecord}>
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Full IPD record</span>
        </Button>
        <Button variant="secondary" size="sm" onClick={onOpenIndent}>
          <Send className="h-3.5 w-3.5" />
          <span>Send indent</span>
        </Button>
        <Button
          size="sm"
          onClick={() => {
            recordWardVitalsAndVisit({
              wardPatientId: wardPatient.id,
              vital: {
                bp,
                pulse,
                temp,
                spo2,
                rr,
                io: `${intake || "—"} / ${output || "—"} ml`,
              },
              note,
              markVisited: true,
            });
            onToast(`Vitals & round saved for ${wardPatient.patientName}`);
            onBack();
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Save vitals &amp; mark visited</span>
        </Button>
      </div>
    </div>
  );
}

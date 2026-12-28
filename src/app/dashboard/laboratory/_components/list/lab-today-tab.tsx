"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Droplets,
  Printer,
  QrCode,
  RefreshCcw,
  Truck,
  Zap,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import {
  computeLabQueueCounts,
  getContainerTagForSample,
} from "@/features/laboratory/services/laboratory.service";
import type { LabTodaySubTab } from "@/features/laboratory/types/laboratory.types";

export function LabTodayTab({
  subTab,
  onChangeSubTab,
  onToast,
}: {
  subTab: LabTodaySubTab;
  onChangeSubTab: (tab: LabTodaySubTab) => void;
  onToast: (msg: string) => void;
}) {
  const { labOrders, receiveLabSample, rejectLabSample } = useLaboratory();
  const [search, setSearch] = useState("");
  const [barcodeScan, setBarcodeScan] = useState("");
  const [scannedSession, setScannedSession] = useState<string[]>([]);

  const counts = useMemo(() => computeLabQueueCounts(labOrders), [labOrders]);

  const waitingToCollect = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labOrders.filter(
      (o) =>
        o.status === "Ordered" &&
        (!q ||
          `${o.patientName} ${o.uhid} ${o.orderNumber} ${o.testName}`
            .toLowerCase()
            .includes(q))
    );
  }, [labOrders, search]);

  const waitingToReceive = useMemo(() => {
    return [...labOrders]
      .filter((o) => o.status === "Ordered")
      .sort((a, b) => (a.urgency === "STAT" && b.urgency !== "STAT" ? -1 : 0));
  }, [labOrders]);

  const collectedOnWay = useMemo(
    () => labOrders.filter((o) => o.status === "Sample Received").slice(0, 8),
    [labOrders]
  );

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeScan.trim();
    if (!code) return;
    const match = waitingToReceive.find(
      (o) =>
        (o.sampleBarcode ?? `S-${o.orderNumber}`).toLowerCase() ===
          code.toLowerCase() || o.orderNumber.toLowerCase() === code.toLowerCase()
    );
    const target = match ?? waitingToReceive[0];
    if (target) {
      receiveLabSample(target.id, code);
      setScannedSession((prev) => [
        `${code} · ${target.patientName} (${target.testName})`,
        ...prev,
      ]);
      setBarcodeScan("");
      onToast(`Received sample ${code} for ${target.testName}`);
    } else {
      onToast("No pending samples left to receive");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "collect" as const, label: "Collect samples", icon: Droplets },
          { id: "receive" as const, label: "Receive samples (scan)", icon: QrCode },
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
                  ? "bg-[var(--fy-soft)] text-[var(--fy-text)] ring-1 ring-[var(--fy-400)]"
                  : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{pill.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "collect" ? (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-foreground">Collect samples</h1>
            <p className="text-xs text-muted-foreground">
              One sample per container for each patient: tests sharing a tube are collected together under one barcode.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="flex items-center gap-3 rounded-[18px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0e9fc] text-[#7a4bc9]">
                <Droplets className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">
                  Samples to collect
                </div>
                <div className="text-lg font-bold">{waitingToCollect.length}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-[18px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">STAT</div>
                <div className="text-lg font-bold">{counts.statOpenCount}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-[18px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]">
                <RefreshCcw className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Recollect</div>
                <div className="text-lg font-bold">0</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-[18px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8eefd] text-[#2f55c9]">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">
                  Collected / Received
                </div>
                <div className="text-lg font-bold">{collectedOnWay.length}</div>
              </div>
            </div>
          </div>

          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Patient, UHID, order, test"
            className="max-w-sm"
          />

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            {waitingToCollect.length === 0 ? (
              <EmptyState
                icon={<Droplets className="h-8 w-8 opacity-40" />}
                message="No sample waiting to be collected."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {waitingToCollect.map((o) => {
                  const tag = getContainerTagForSample(o.sampleType);
                  const code = o.sampleBarcode ?? `S-${o.orderNumber}`;
                  return (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-foreground">{code}</span>
                          <StatusBadge label={tag.label} tone={tag.tone} />
                          {o.urgency !== "Routine" && (
                            <StatusBadge label={o.urgency} tone="red" />
                          )}
                        </div>
                        <div className="mt-0.5 text-muted-foreground">
                          {o.patientName} &middot; {o.uhid} &middot; {o.testName}
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          receiveLabSample(o.id, code);
                          onToast(`Collected & logged barcode ${code}`);
                        }}
                      >
                        Collect sample
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Collected, on the way to the lab
              </h2>
              <p className="text-xs text-muted-foreground">
                Reprint a label if needed.
              </p>
            </div>
            <div className="divide-y divide-border/60 text-xs">
              {collectedOnWay.map((o) => {
                const tag = getContainerTagForSample(o.sampleType);
                const code = o.sampleBarcode ?? `S-${o.orderNumber}`;
                return (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-foreground">{code}</span>
                      <StatusBadge label={tag.label} tone={tag.tone} />
                      <span className="font-semibold text-foreground">
                        {o.patientName} &middot; {o.uhid}
                      </span>
                      <span className="text-muted-foreground">{o.testName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToast(`Reprinted barcode label ${code}`)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-[#2f55c9] hover:bg-muted"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-foreground">Receive samples</h1>
              <p className="text-xs text-muted-foreground">
                Scan each tube as it reaches the lab; reject at once if it is not fit. F2 opens this screen
              </p>
            </div>
            <span className="rounded-full bg-[#e8eefd] px-3 py-1 text-xs font-semibold text-[#2f55c9]">
              {scannedSession.length} received today
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="space-y-4 xl:col-span-7">
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0e9fc] text-[#7a4bc9]">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground">
                      Scan sample barcode
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Scan one after another: each is received at once. Or type the number and press Enter.
                    </p>
                  </div>
                </div>
                <form onSubmit={handleBarcodeSubmit}>
                  <Input
                    value={barcodeScan}
                    onChange={(e) => setBarcodeScan(e.target.value)}
                    placeholder="e.g. S-LAB2026-00004"
                    className="h-11 border-[#2f55c9]"
                  />
                </form>
              </div>

              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-2">
                <h2 className="text-sm font-bold text-foreground">
                  Scanned this session
                </h2>
                {scannedSession.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Nothing scanned yet.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {scannedSession.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2 font-medium text-[var(--fy-text)]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Waiting to be received
                </h2>
                <p className="text-xs text-muted-foreground">
                  {waitingToReceive.length} sample(s) collected, STAT first
                </p>
              </div>
              <div className="divide-y divide-border/60">
                {waitingToReceive.map((o) => {
                  const tag = getContainerTagForSample(o.sampleType);
                  const code = o.sampleBarcode ?? `S-${o.orderNumber}`;
                  return (
                    <div key={o.id} className="space-y-2 py-3 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-foreground">{code}</span>
                        <StatusBadge label={tag.label} tone={tag.tone} />
                        <span className="font-semibold text-foreground">
                          {o.patientName} &middot; {o.uhid}
                        </span>
                      </div>
                      <div className="text-muted-foreground">{o.testName}</div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            rejectLabSample(o.id);
                            onToast(`Rejected sample ${code} for recollection`);
                          }}
                          className="font-semibold text-[var(--fy-rose)] hover:underline"
                        >
                          Reject
                        </button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            receiveLabSample(o.id, code);
                            setScannedSession((prev) => [
                              `${code} · ${o.patientName}`,
                              ...prev,
                            ]);
                            onToast(`Received sample ${code}`);
                          }}
                        >
                          Receive
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {waitingToReceive.length === 0 && (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    All samples have been received.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

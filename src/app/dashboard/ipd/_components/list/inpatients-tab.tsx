"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Percent,
  Plus,
  Search,
  UserCheck,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import {
  computeIpdFinancials,
  computeWardOccupancy,
  filterWardPatientsSearch,
} from "@/features/ipd/services/ipd.service";
import type { InpatientsSubTab } from "@/features/ipd/types/ipd.types";
import { formatMoney } from "@/lib/utils";
import type { IpdAdmissionRequest, WardPatientRecord } from "@/types/hms.types";

export function InpatientsTab({
  onOpenNewAdmission,
  onOpenRecord,
  onAdmitRequest,
}: {
  onOpenNewAdmission: (prefill?: { wardName?: string; bed?: string }) => void;
  onOpenRecord: (wp: WardPatientRecord) => void;
  onAdmitRequest: (req: IpdAdmissionRequest) => void;
}) {
  const { config, wardPatients, admissionRequests } = useIpd();
  const [subTab, setSubTab] = useState<InpatientsSubTab>("wards");
  const [searchQuery, setSearchQuery] = useState("");
  const [drilledWardName, setDrilledWardName] = useState<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const occupancy = useMemo(
    () => computeWardOccupancy(wardPatients),
    [wardPatients]
  );

  const activePatients = useMemo(
    () =>
      filterWardPatientsSearch(
        wardPatients.filter((w) => w.status === "Active"),
        searchQuery
      ),
    [searchQuery, wardPatients]
  );

  const dischargedPatients = useMemo(
    () =>
      filterWardPatientsSearch(
        wardPatients.filter((w) => w.status === "Discharged"),
        searchQuery
      ),
    [searchQuery, wardPatients]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === "1") {
        e.preventDefault();
        setSubTab("wards");
      } else if (e.key === "2") {
        e.preventDefault();
        setSubTab("requests");
      } else if (e.key === "3") {
        e.preventDefault();
        setSubTab("admitted");
      } else if (e.key === "4") {
        e.preventDefault();
        setSubTab("discharged");
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        onOpenNewAdmission();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenNewAdmission]);

  const metricItems: MetricStripItem[] = [
    {
      id: "requests",
      label: "Requests",
      value: admissionRequests.length,
      icon: <ClipboardList className="h-4 w-4 text-[var(--fy-amber)]" />,
      active: subTab === "requests",
      onClick: () => setSubTab("requests"),
    },
    {
      id: "admitted",
      label: "Admitted",
      value: occupancy.occupiedBeds,
      icon: <UserCheck className="h-4 w-4" />,
      active: subTab === "admitted",
      onClick: () => setSubTab("admitted"),
    },
    {
      id: "free",
      label: "Beds free",
      value: `${occupancy.freeBeds} / ${occupancy.totalBeds}`,
      icon: <BedDouble className="h-4 w-4 text-[var(--fy-text)]" />,
      active: subTab === "wards",
      onClick: () => setSubTab("wards"),
    },
    {
      id: "occupancy",
      label: "Occupancy",
      value: `${occupancy.occupancyPercent}%`,
      icon: <Percent className="h-4 w-4" />,
      onClick: () => setSubTab("wards"),
    },
  ];

  const tableColumns: AppTableColumn<WardPatientRecord>[] = [
    {
      key: "patient",
      header: "Patient",
      render: (wp) => (
        <button
          type="button"
          onClick={() => onOpenRecord(wp)}
          className="text-left"
        >
          <div className="font-bold text-foreground hover:text-[var(--fy-text)]">
            {wp.patientName}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {wp.uhid} · {wp.ageYears}Y · {wp.gender}
          </div>
        </button>
      ),
    },
    {
      key: "admission",
      header: "Admission",
      render: (wp) => <span className="font-semibold text-foreground">{wp.ipdNumber}</span>,
    },
    {
      key: "bed",
      header: "Bed",
      render: (wp) => (
        <span>
          {wp.ward} · <strong>{wp.bed}</strong>
        </span>
      ),
    },
    { key: "doctor", header: "Doctor", render: (wp) => wp.doctorName },
    {
      key: "day",
      header: "Day",
      align: "center",
      render: (wp) => `Day ${wp.dayNumber}`,
    },
    {
      key: "balance",
      header: "Balance",
      render: (wp) => {
        const fin = computeIpdFinancials(wp);
        return fin.balance > 0 ? (
          <span className="font-bold text-[var(--fy-rose)]">
            {formatMoney(fin.balance, config.currencySymbol)}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (wp) => (
        <StatusBadge
          label={wp.status}
          tone={wp.status === "Active" ? "green" : "slate"}
        />
      ),
    },
  ];

  const drilledWard = useMemo(
    () => occupancy.wards.find((w) => w.name === drilledWardName) ?? null,
    [drilledWardName, occupancy.wards]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="IPD — In-patients"
        subtitle="Admissions against the permanent UHID. Alt+1…4 tabs · Alt+N new admission"
        actions={
          <Button onClick={() => onOpenNewAdmission()}>
            <Plus className="h-4 w-4" />
            <span>New admission</span>
          </Button>
        }
      />

      <MetricStrip items={metricItems} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-full bg-card p-1 shadow-[var(--fy-shadow)]">
          {(
            [
              { id: "wards", label: "Wards" },
              { id: "requests", label: `Requests (${admissionRequests.length})` },
              { id: "admitted", label: `In-patients (${activePatients.length})` },
              { id: "discharged", label: `Discharged (${dischargedPatients.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                setDrilledWardName(null);
              }}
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

        <div className="flex min-w-[260px] flex-1 items-center gap-2 rounded-full bg-card px-4 py-2 shadow-[var(--fy-shadow)] sm:max-w-sm">
          <Search className="h-4 w-4 text-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search admitted patient by name, UHID, mobile, admission no., bed or doctor"
            className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-[var(--fy-faint)]"
          />
        </div>
      </div>

      {subTab === "wards" ? (
        drilledWard ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setDrilledWardName(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-[var(--fy-shadow)] hover:bg-[var(--fy-soft)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All wards</span>
            </button>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-foreground">{drilledWard.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {drilledWard.type} · {drilledWard.floor} ·{" "}
                    {formatMoney(drilledWard.dailyRate, config.currencySymbol)}/day
                  </p>
                </div>
                <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]">
                  {drilledWard.freeCount} of {drilledWard.totalBeds} free
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {drilledWard.beds.map((b) => {
                  const occ = b.occupant;
                  return (
                    <button
                      key={b.bed}
                      type="button"
                      onClick={() =>
                        occ
                          ? onOpenRecord(occ)
                          : onOpenNewAdmission({
                              wardName: drilledWard.name,
                              bed: b.bed,
                            })
                      }
                      className={`rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 ${
                        occ
                          ? "bg-[var(--fy-rose-bg)] ring-1 ring-[var(--fy-rose)]/30"
                          : "bg-[var(--fy-soft)] ring-1 ring-[var(--fy-600)]/30"
                      }`}
                    >
                      <div className="text-xs font-bold text-foreground">{b.bed}</div>
                      <div
                        className={`mt-1 truncate text-[11px] font-semibold ${
                          occ ? "text-[var(--fy-rose)]" : "text-[var(--fy-text)]"
                        }`}
                      >
                        {occ ? occ.patientName : "Available"}
                      </div>
                      {occ && (
                        <div className="truncate text-[10px] text-muted-foreground">
                          {occ.ipdNumber}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {occupancy.wards.map((w) => {
              const pct =
                w.totalBeds > 0
                  ? Math.round((w.occupiedCount / w.totalBeds) * 100)
                  : 0;
              return (
                <div
                  key={w.wardId}
                  onClick={() => setDrilledWardName(w.name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDrilledWardName(w.name);
                    }
                  }}
                  className="cursor-pointer rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-foreground">{w.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {w.type} · {w.floor} ·{" "}
                        {formatMoney(w.dailyRate, config.currencySymbol)}/day
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]">
                      {w.freeCount} of {w.totalBeds} free
                    </span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[var(--fy-700)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {w.occupiedCount} patient(s) admitted
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {w.beds.map((b) => (
                      <span
                        key={b.bed}
                        title={
                          b.occupant
                            ? `${b.occupant.patientName} · ${b.occupant.ipdNumber}`
                            : "Available"
                        }
                        className={`rounded-lg px-2 py-0.5 text-[10.5px] font-semibold ${
                          b.occupant
                            ? "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]"
                            : "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                        }`}
                      >
                        {b.bed}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : subTab === "requests" ? (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {admissionRequests.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-8 w-8 opacity-40" />}
              message="No pending admission requests."
            />
          ) : (
            <div className="divide-y divide-border/70">
              {admissionRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {req.patientName}
                      </span>
                      <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                        {req.uhid}
                      </span>
                      <PriorityBadge
                        level={
                          req.priority === "Emergency"
                            ? "critical"
                            : req.priority === "Urgent"
                            ? "high"
                            : "routine"
                        }
                      />
                    </div>
                    <div className="mt-0.5 text-muted-foreground">
                      Requested by {req.doctorName} · Preferred: {req.preferredWard} ·{" "}
                      {req.createdAt}
                    </div>
                    <div className="mt-1 text-foreground">{req.reason}</div>
                  </div>
                  <Button size="sm" onClick={() => onAdmitRequest(req)}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Admit patient</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <AppTable
            data={subTab === "admitted" ? activePatients : dischargedPatients}
            columns={tableColumns}
            rowKey={(wp) => wp.id}
            selectable
            selectedKeys={selectedKeys}
            onToggleRow={(key) => {
              setSelectedKeys((prev) => {
                const next = new Set(prev);
                if (next.has(key)) next.delete(key);
                else next.add(key);
                return next;
              });
            }}
            onToggleAll={(checked) => {
              const rows = subTab === "admitted" ? activePatients : dischargedPatients;
              setSelectedKeys(checked ? new Set(rows.map((r) => r.id)) : new Set());
            }}
            minWidthClass="min-w-[760px]"
            emptyMessage={
              subTab === "admitted"
                ? "No active admitted patients."
                : "No discharged patients yet."
            }
          />
        </div>
      )}
    </div>
  );
}

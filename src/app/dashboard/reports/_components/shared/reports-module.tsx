"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BedDouble,
  Download,
  ExternalLink,
  FlaskConical,
  IndianRupee,
  Microscope,
  Pill,
  Printer,
  ShieldAlert,
  Stethoscope,
  Users,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
import { computeIpdFinancials, computeWardOccupancy } from "@/features/ipd/services/ipd.service";
import { computeLabQueueCounts } from "@/features/laboratory/services/laboratory.service";
import { computePharmacyKpis } from "@/features/pharmacy/services/pharmacy.service";
import { useHospitalReports } from "@/features/reports/hooks/use-hospital-reports";
import type { HospitalReportTabId } from "@/features/reports/types/reports.types";
import { RECENT_ACTIVITY } from "@/lib/data/hms-seed";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { ActivityEvent, LabOrderRecord, OpdEncounterRecord } from "@/types/hms.types";

export function ReportsModule() {
  const {
    config,
    patients,
    appointments,
    encounters,
    wardPatients,
    labOrders,
    pharmacyRxQueue,
    pharmacyInventory,
    bills,
    receipts,
    expenses,
    collectionToday,
    doctorsCatalog,
  } = useHospitalReports();

  const [activeTab, setActiveTab] = useState<HospitalReportTabId>("overview");
  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const wardOcc = useMemo(() => computeWardOccupancy(wardPatients), [wardPatients]);
  const labCounts = useMemo(() => computeLabQueueCounts(labOrders), [labOrders]);
  const phmKpis = useMemo(() => computePharmacyKpis(pharmacyInventory), [pharmacyInventory]);
  const totalDues = useMemo(
    () => patients.reduce((s, p) => s + p.balanceDue, 0),
    [patients]
  );

  const doctorPerfRows = useMemo(
    () =>
      doctorsCatalog.map((d) => {
        const docEncs = encounters.filter((e) => e.doctorId === d.id && e.status !== "cancelled");
        const completed = docEncs.filter((e) => e.status === "completed").length;
        const rev = docEncs.filter((e) => e.paid).reduce((s, e) => s + e.fee, 0);
        return {
          id: d.id,
          doctor: d.name,
          department: d.department,
          totalOpd: docEncs.length,
          completed,
          appts: appointments.filter((a) => a.doctorId === d.id).length,
          feeCollected: rev,
        };
      }),
    [appointments, doctorsCatalog, encounters]
  );

  const exportCsvSnapshot = () => {
    const rows = [
      ["Metric", "Value", "As Of"],
      ["Registered Patients", String(patients.length), DISPLAY_DATE],
      ["OPD Encounters", String(encounters.length), DISPLAY_DATE],
      ["IPD Occupancy", `${wardOcc.occupancyPercent}% (${wardOcc.occupiedBeds}/${wardOcc.totalBeds})`, DISPLAY_DATE],
      ["Pending Lab Orders", String(labCounts.pendingTotal), DISPLAY_DATE],
      ["Low Stock Medicines", String(phmKpis.lowStockCount), DISPLAY_DATE],
      ["Collection Today", money(collectionToday), DISPLAY_DATE],
      ["Total Patient Dues", money(totalDues), DISPLAY_DATE],
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hms-hospital-report-${TODAY_ISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const overviewMetrics: MetricStripItem[] = [
    { id: "pts", label: "Total Patients", value: patients.length, icon: <Users className="h-4 w-4" />, onClick: () => setActiveTab("opd") },
    { id: "opd", label: "OPD Visits Today", value: encounters.length, icon: <Stethoscope className="h-4 w-4" />, onClick: () => setActiveTab("opd") },
    { id: "ipd", label: "IPD Bed Occupancy", value: `${wardOcc.occupancyPercent}%`, icon: <BedDouble className="h-4 w-4" />, onClick: () => setActiveTab("ipd") },
    { id: "lab", label: "Pending Lab Orders", value: labCounts.pendingTotal, icon: <Microscope className="h-4 w-4" />, onClick: () => setActiveTab("lab-pharmacy") },
    { id: "rev", label: "Today's Collection", value: money(collectionToday), icon: <IndianRupee className="h-4 w-4 text-[var(--fy-text)]" />, onClick: () => setActiveTab("revenue") },
  ];

  const encounterCols: AppTableColumn<OpdEncounterRecord>[] = [
    { key: "tok", header: "Token", render: (e) => <span className="font-bold">{e.tokenNumber}</span> },
    { key: "pt", header: "Patient", render: (e) => `${e.patientName} (${e.uhid})` },
    { key: "doc", header: "Doctor", render: (e) => `${e.doctorName} · ${e.department}` },
    { key: "fee", header: "Fee", render: (e) => `${money(e.fee)} (${e.paid ? "Paid" : "Due"})` },
    { key: "st", header: "Status", render: (e) => <StatusBadge label={e.status} tone={e.status === "completed" ? "green" : "amber"} /> },
  ];

  const labCols: AppTableColumn<LabOrderRecord>[] = [
    { key: "no", header: "Order", render: (o) => <span className="font-bold">{o.orderNumber}</span> },
    { key: "pt", header: "Patient", render: (o) => `${o.patientName} (${o.uhid})` },
    { key: "test", header: "Test", render: (o) => o.testName },
    { key: "urg", header: "Urgency", render: (o) => o.urgency },
    { key: "st", header: "Status", render: (o) => <StatusBadge label={o.status} tone={o.status === "Verified" ? "green" : "amber"} /> },
  ];

  const auditCols: AppTableColumn<ActivityEvent>[] = [
    { key: "act", header: "Event", render: (a) => <span className="font-bold">{a.action}</span> },
    { key: "mod", header: "Module", render: (a) => a.module },
    { key: "det", header: "Detail", render: (a) => a.detail ?? "—" },
    { key: "actor", header: "Actor", render: (a) => a.actor },
    { key: "ts", header: "Timestamp", render: (a) => a.timestamp },
  ];

  return (
    <HmsShell
      pageTitle="Reports"
      breadcrumbTrail="Reports / Hospital Analytics"
      activeNav="reports"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Hospital Reports & MIS"
          subtitle={`Live clinical, occupancy, diagnostic, pharmacy & revenue reports as of ${DISPLAY_DATE}`}
          actions={
            <div className="flex flex-wrap gap-2">
              <Link href="/dashboard/billing">
                <Button variant="secondary">
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>44 Accounts Reports</span>
                </Button>
              </Link>
              <Button variant="secondary" onClick={exportCsvSnapshot}>
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </Button>
            </div>
          }
        />

        <MetricStrip items={overviewMetrics} />

        <SegmentedTabs
          id="hms-reports-tabs"
          label="Hospital report categories"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: "overview", label: "Overview", icon: <BarChart3 className="h-3.5 w-3.5" /> },
            { id: "opd", label: "OPD & Doctors", icon: <Stethoscope className="h-3.5 w-3.5" /> },
            { id: "ipd", label: "IPD Occupancy", icon: <BedDouble className="h-3.5 w-3.5" /> },
            { id: "lab-pharmacy", label: "Lab & Pharmacy", icon: <FlaskConical className="h-3.5 w-3.5" /> },
            { id: "revenue", label: "Revenue & Dues", icon: <IndianRupee className="h-3.5 w-3.5" /> },
            { id: "audit", label: "Audit Log", icon: <ShieldAlert className="h-3.5 w-3.5" /> },
          ]}
        />

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
              <h3 className="text-sm font-bold text-foreground">Doctor-wise OPD Summary</h3>
              <AppTable
                data={doctorPerfRows}
                rowKey={(r) => r.id}
                columns={[
                  { key: "doc", header: "Doctor", render: (r) => <span className="font-bold">{r.doctor}</span> },
                  { key: "dept", header: "Department", render: (r) => r.department },
                  { key: "opd", header: "OPD", align: "center", render: (r) => r.totalOpd },
                  { key: "done", header: "Done", align: "center", render: (r) => r.completed },
                  { key: "rev", header: "Fees", align: "right", render: (r) => money(r.feeCollected) },
                ]}
              />
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
              <h3 className="text-sm font-bold text-foreground">Ward Bed Utilization Summary</h3>
              <AppTable
                data={wardOcc.wards}
                rowKey={(w) => w.wardId}
                columns={[
                  { key: "ward", header: "Ward", render: (w) => <span className="font-bold">{w.name}</span> },
                  { key: "rate", header: "Rate/day", render: (w) => money(w.dailyRate) },
                  { key: "occ", header: "Occupied", align: "center", render: (w) => `${w.occupiedCount}/${w.totalBeds}` },
                  { key: "free", header: "Free", align: "right", render: (w) => w.freeCount },
                ]}
              />
            </div>
          </div>
        )}

        {activeTab === "opd" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
            <h3 className="text-sm font-bold text-foreground">Today&apos;s OPD Encounter Register</h3>
            <AppTable
              data={encounters}
              columns={encounterCols}
              rowKey={(e) => e.id}
              emptyMessage="No OPD encounters registered today yet."
            />
          </div>
        )}

        {activeTab === "ipd" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
            <h3 className="text-sm font-bold text-foreground">IPD Census &amp; Financial Ledger</h3>
            <AppTable
              data={wardPatients}
              rowKey={(w) => w.id}
              columns={[
                { key: "ipd", header: "IPD No.", render: (w) => <span className="font-bold">{w.ipdNumber}</span> },
                { key: "pt", header: "Patient", render: (w) => `${w.patientName} (${w.uhid})` },
                { key: "bed", header: "Ward · Bed", render: (w) => `${w.ward} · ${w.bed}` },
                { key: "day", header: "Stay", align: "center", render: (w) => `Day ${w.dayNumber}` },
                { key: "chg", header: "Charges", render: (w) => money(computeIpdFinancials(w).netCharges) },
                { key: "adv", header: "Advance", render: (w) => money(w.advancePaid) },
                { key: "st", header: "Status", render: (w) => <StatusBadge label={w.status} tone={w.status === "Active" ? "green" : "slate"} /> },
              ]}
            />
          </div>
        )}

        {activeTab === "lab-pharmacy" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Lab samples pending", value: labCounts.samplesCount, icon: Microscope },
                { label: "Lab awaiting verification", value: labCounts.verificationCount, icon: FlaskConical },
                { label: "Pending Pharmacy Rx", value: pharmacyRxQueue.filter((r) => r.status !== "Dispensed").length, icon: Pill },
                { label: "Low-stock medicines", value: phmKpis.lowStockCount, icon: Pill },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.label} className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-base font-bold">{c.value}</div>
                      <div className="text-[11px] text-muted-foreground">{c.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
              <h3 className="text-sm font-bold text-foreground">Laboratory Order Status</h3>
              <AppTable data={labOrders} columns={labCols} rowKey={(o) => o.id} />
            </div>
          </div>
        )}

        {activeTab === "revenue" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Bills generated", value: bills.filter((b) => b.status !== "Draft").length },
                { label: "Receipts posted", value: receipts.length },
                { label: "Expenses recorded", value: expenses.length },
                { label: "Patient dues outstanding", value: money(totalDues) },
              ].map((c) => (
                <div key={c.label} className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
                  <div className="text-[11px] text-muted-foreground">{c.label}</div>
                  <div className="mt-1 text-lg font-bold text-foreground">{c.value}</div>
                </div>
              ))}
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
              <h3 className="text-sm font-bold text-foreground">Receipts Register</h3>
              <AppTable
                data={receipts}
                rowKey={(r) => r.id}
                columns={[
                  { key: "no", header: "Receipt", render: (r) => <span className="font-bold">{r.receiptNumber}</span> },
                  { key: "dt", header: "Date", render: (r) => r.date },
                  { key: "src", header: "Party", render: (r) => r.sourceLabel },
                  { key: "mode", header: "Mode", render: (r) => r.mode },
                  { key: "amt", header: "Amount", align: "right", render: (r) => money(r.amount) },
                ]}
              />
            </div>
          </div>
        )}

        {activeTab === "audit" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
            <h3 className="text-sm font-bold text-foreground">Security &amp; Activity Audit Trail</h3>
            <AppTable data={RECENT_ACTIVITY} columns={auditCols} rowKey={(a) => a.id} />
          </div>
        )}
      </div>
    </HmsShell>
  );
}

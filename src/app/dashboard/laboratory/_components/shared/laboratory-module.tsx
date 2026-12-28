"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Microscope,
  PhoneCall,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import { computeLabQueueCounts } from "@/features/laboratory/services/laboratory.service";
import type { LabTabId } from "@/features/laboratory/types/laboratory.types";
import { formatMoney } from "@/lib/utils";
import type { LabOrderRecord, LabTestMasterItem, UrgencyLevel } from "@/types/hms.types";
import {
  CriticalCallModal,
  LabResultEntryModal,
  NewLabOrderModal,
} from "../form/lab-modals";

export function LaboratoryModule() {
  const {
    config,
    labOrders,
    labCatalog,
    receiveLabSample,
    verifyLabOrder,
    addLabCatalogTest,
  } = useLaboratory();

  const [activeTab, setActiveTab] = useState<LabTabId>("samples");
  const [searchQuery, setSearchQuery] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState<"all" | UrgencyLevel>("all");
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [entryTarget, setEntryTarget] = useState<LabOrderRecord | null>(null);
  const [criticalTarget, setCriticalTarget] = useState<LabOrderRecord | null>(null);
  const [addTestOpen, setAddTestOpen] = useState(false);
  const [testName, setTestName] = useState("");
  const [testCat, setTestCat] = useState("Biochemistry");
  const [testSample, setTestSample] = useState("Serum");
  const [testPrice, setTestPrice] = useState("400");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const counts = useMemo(() => computeLabQueueCounts(labOrders), [labOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labOrders.filter((o) => {
      if (activeTab === "samples" && o.status !== "Ordered") return false;
      if (activeTab === "entry" && o.status !== "Sample Received") return false;
      if (activeTab === "verification" && o.status !== "Result Entered") return false;
      if (activeTab === "critical" && !o.hasCritical) return false;
      if (activeTab === "completed" && o.status !== "Verified") return false;
      if (urgencyFilter !== "all" && o.urgency !== urgencyFilter) return false;
      if (
        q &&
        !`${o.orderNumber} ${o.patientName} ${o.uhid} ${o.testName} ${o.sampleBarcode ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeTab, labOrders, searchQuery, urgencyFilter]);

  const metricItems: MetricStripItem[] = [
    {
      id: "samples",
      label: "Samples to receive",
      value: counts.samplesCount,
      icon: <QrCode className="h-4 w-4 text-blue-500" />,
      active: activeTab === "samples",
      onClick: () => setActiveTab("samples"),
    },
    {
      id: "entry",
      label: "Result entry queue",
      value: counts.entryCount,
      icon: <FlaskConical className="h-4 w-4 text-[var(--fy-amber)]" />,
      active: activeTab === "entry",
      onClick: () => setActiveTab("entry"),
    },
    {
      id: "verification",
      label: "Awaiting verification",
      value: counts.verificationCount,
      icon: <ShieldCheck className="h-4 w-4 text-violet-500" />,
      active: activeTab === "verification",
      onClick: () => setActiveTab("verification"),
    },
    {
      id: "critical",
      label: "Critical alerts pending call",
      value: counts.criticalCount,
      icon: <AlertTriangle className="h-4 w-4 text-[var(--fy-rose)]" />,
      active: activeTab === "critical",
      onClick: () => setActiveTab("critical"),
    },
    {
      id: "verified",
      label: "Verified today",
      value: counts.verifiedCount,
      icon: <CheckCircle2 className="h-4 w-4 text-[var(--fy-text)]" />,
      active: activeTab === "completed",
      onClick: () => setActiveTab("completed"),
    },
  ];

  const catalogCols: AppTableColumn<LabTestMasterItem>[] = [
    { key: "name", header: "Test Name", render: (t) => <span className="font-bold">{t.name}</span> },
    { key: "cat", header: "Category", render: (t) => t.category },
    { key: "sample", header: "Sample", render: (t) => t.sampleType },
    {
      key: "price",
      header: "Tariff",
      align: "right",
      render: (t) => formatMoney(t.price, config.currencySymbol),
    },
  ];

  return (
    <HmsShell
      pageTitle="Laboratory"
      breadcrumbTrail="Laboratory / Diagnostics Workbench"
      activeNav="laboratory"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Laboratory & Diagnostics"
          subtitle={`${counts.pendingTotal} pending orders · sample barcode receiving, result entry, verification & critical doctor alerts`}
          actions={
            <div className="flex flex-wrap gap-2">
              {activeTab === "catalog" && (
                <Button variant="secondary" onClick={() => setAddTestOpen(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add test master</span>
                </Button>
              )}
              <Button onClick={() => setNewOrderOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                <span>New lab order</span>
              </Button>
            </div>
          }
        />

        <MetricStrip items={metricItems} />

        <SegmentedTabs
          id="hms-lab-tabs"
          label="Laboratory workflow tabs"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: "samples", label: `Samples (${counts.samplesCount})`, icon: <QrCode className="h-3.5 w-3.5" /> },
            { id: "entry", label: `Result entry (${counts.entryCount})`, icon: <FlaskConical className="h-3.5 w-3.5" /> },
            { id: "verification", label: `Verification (${counts.verificationCount})`, icon: <ShieldCheck className="h-3.5 w-3.5" /> },
            { id: "critical", label: `Critical (${counts.criticalCount})`, icon: <AlertTriangle className="h-3.5 w-3.5" /> },
            { id: "completed", label: `Completed (${counts.verifiedCount})`, icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
            { id: "catalog", label: `Test Catalog (${labCatalog.length})`, icon: <Microscope className="h-3.5 w-3.5" /> },
          ]}
        />

        {activeTab === "catalog" ? (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <AppTable data={labCatalog} columns={catalogCols} rowKey={(t) => t.id} />
          </div>
        ) : (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <FilterToolbar
              searchValue={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Search order no., barcode, patient UHID or test name..."
              pills={[
                { id: "all", label: "All urgency" },
                { id: "STAT", label: "STAT", dotColorClass: "bg-[var(--fy-rose)]" },
                { id: "Urgent", label: "Urgent", dotColorClass: "bg-[var(--fy-amber)]" },
                { id: "Routine", label: "Routine", dotColorClass: "bg-[var(--fy-600)]" },
              ]}
              activePill={urgencyFilter}
              onPillChange={setUrgencyFilter}
            />

            {filteredOrders.length === 0 ? (
              <EmptyState
                icon={<Microscope className="h-8 w-8 opacity-40" />}
                message="No lab orders in this stage."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {filteredOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-foreground">{o.orderNumber}</span>
                        <span className="text-sm font-bold text-foreground">{o.patientName}</span>
                        <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                          {o.uhid}
                        </span>
                        <PriorityBadge
                          level={
                            o.urgency === "STAT"
                              ? "critical"
                              : o.urgency === "Urgent"
                              ? "high"
                              : "routine"
                          }
                        />
                        <StatusBadge
                          label={o.status}
                          tone={
                            o.status === "Verified"
                              ? "green"
                              : o.status === "Result Entered"
                              ? "purple"
                              : o.status === "Sample Received"
                              ? "blue"
                              : "amber"
                          }
                        />
                        {o.hasCritical && (
                          <StatusBadge
                            label={
                              o.criticalInformedAt
                                ? `Doctor informed (${o.criticalInformedTo})`
                                : "Critical · Inform doctor"
                            }
                            tone="red"
                          />
                        )}
                      </div>

                      <div className="text-muted-foreground">
                        <strong>{o.testName}</strong> ({o.sampleType ?? "Serum"}) · {o.doctorName} ·{" "}
                        {o.orderedAt}
                        {o.sampleBarcode ? ` · Barcode ${o.sampleBarcode}` : ""}
                      </div>

                      {o.results && o.results.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-2">
                          {o.results.map((r) => (
                            <span
                              key={r.key}
                              className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                                r.flag === "Critical"
                                  ? "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]"
                                  : r.flag === "High" || r.flag === "Low"
                                  ? "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]"
                                  : "bg-muted text-foreground"
                              }`}
                            >
                              {r.label}: {r.value} {r.unit}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {o.status === "Ordered" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            receiveLabSample(o.id);
                            showToast(`Sample received for ${o.orderNumber}`);
                          }}
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          <span>Receive sample</span>
                        </Button>
                      )}

                      {o.status === "Sample Received" && (
                        <Button size="sm" onClick={() => setEntryTarget(o)}>
                          <FlaskConical className="h-3.5 w-3.5" />
                          <span>Enter results</span>
                        </Button>
                      )}

                      {o.status === "Result Entered" && (
                        <>
                          {o.hasCritical && !o.criticalInformedAt && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setCriticalTarget(o)}
                            >
                              <PhoneCall className="h-3.5 w-3.5" />
                              <span>Inform doctor</span>
                            </Button>
                          )}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setEntryTarget(o)}
                          >
                            <span>Edit results</span>
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => {
                              verifyLabOrder(o.id);
                              showToast(`Verified report ${o.orderNumber}`);
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve &amp; verify</span>
                          </Button>
                        </>
                      )}

                      {o.status === "Verified" && (
                        <Button variant="secondary" size="sm" onClick={() => window.print()}>
                          <Printer className="h-3.5 w-3.5" />
                          <span>Print report</span>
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

      {newOrderOpen && (
        <NewLabOrderModal
          open
          onClose={() => setNewOrderOpen(false)}
          onCreated={(no, name) => showToast(`Lab order ${no} created (${name})`)}
        />
      )}

      {entryTarget && (
        <LabResultEntryModal
          order={entryTarget}
          onClose={() => setEntryTarget(null)}
          onSaved={(no) => showToast(`Results saved for ${no} — ready to verify`)}
        />
      )}

      {criticalTarget && (
        <CriticalCallModal
          order={criticalTarget}
          onClose={() => setCriticalTarget(null)}
          onLogged={(doc) => showToast(`Logged critical call to ${doc}`)}
        />
      )}

      {addTestOpen && (
        <AppFormModal
          open
          onClose={() => setAddTestOpen(false)}
          title="Add lab test master"
          maxWidth="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!testName.trim()) return;
              addLabCatalogTest({
                name: testName.trim(),
                category: testCat,
                sampleType: testSample,
                price: Number(testPrice) || 300,
              });
              setTestName("");
              setAddTestOpen(false);
              showToast(`Added ${testName} to lab test catalog`);
            }}
            className="space-y-3.5 p-5 text-xs"
          >
            <Input
              required
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="Test name *"
              className="border-border bg-muted"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                value={testCat}
                onChange={(e) => setTestCat(e.target.value)}
                placeholder="Category"
                className="border-border bg-muted"
              />
              <Input
                value={testSample}
                onChange={(e) => setTestSample(e.target.value)}
                placeholder="Sample type"
                className="border-border bg-muted"
              />
            </div>
            <Input
              type="number"
              min={0}
              value={testPrice}
              onChange={(e) => setTestPrice(e.target.value)}
              placeholder="Tariff"
              className="border-border bg-muted"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setAddTestOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save test</Button>
            </div>
          </form>
        </AppFormModal>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)] lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 text-[#cdeedb]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </HmsShell>
  );
}

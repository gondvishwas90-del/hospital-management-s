"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  DatabaseBackup,
  FileText,
  FlaskConical,
  FolderKanban,
  History,
  IndianRupee,
  Layers,
  Percent,
  Pill,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Store,
  Tag,
  Truck,
  Users,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { AppTable } from "@/components/data-table/app-table";
import { SelectField } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSetup } from "@/features/setup/hooks/use-setup";
import {
  ROLE_PERMISSION_MATRIX,
  SETUP_SECTIONS,
  SETUP_TILES,
} from "@/features/setup/services/setup.service";
import type { SetupTileId } from "@/features/setup/types/setup.types";
import {
  BILLING_SERVICES_MASTER,
  CLINICAL_NOTE_TEMPLATES,
  RECENT_ACTIVITY,
} from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";
import type { UserRole } from "@/types/hms.types";
import { SetupSettingsView } from "../form/setup-settings-view";
import { SetupWardsView } from "../list/setup-wards-view";

const TILE_ICONS: Record<
  SetupTileId,
  React.ComponentType<{ className?: string }>
> = {
  departments: Building2,
  doctors: Stethoscope,
  "rx-templates": FileText,
  "note-templates": ClipboardList,
  "wards-beds": BedDouble,
  "lab-tests": FlaskConical,
  medicines: Pill,
  suppliers: Truck,
  "product-groups": FolderKanban,
  "product-categories": Tag,
  stores: Store,
  "hospital-services": Layers,
  "service-prices": IndianRupee,
  "opd-charges": CreditCard,
  "charge-heads": FolderKanban,
  "payment-methods": CreditCard,
  "discount-rules": Percent,
  users: Users,
  "roles-permissions": ShieldCheck,
  "hospital-settings": Settings,
  "audit-log": History,
  "backup-restore": DatabaseBackup,
};

export function SetupModule() {
  const {
    config,
    departments,
    doctorsCatalog,
    staffUsers,
    rxTemplates,
    labCatalog,
    pharmacyInventory,
    suppliers,
    addDepartment,
    toggleDepartmentActive,
    addDoctorProfile,
    addStaffUser,
    toggleStaffUserActive,
    addLabCatalogTest,
  } = useSetup();

  const [search, setSearch] = useState("");
  const [activeTileId, setActiveTileId] = useState<SetupTileId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add department modal
  const [deptModal, setDeptModal] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [deptHead, setDeptHead] = useState("");

  // Add doctor modal
  const [docModal, setDocModal] = useState(false);
  const [docName, setDocName] = useState("");
  const [docDept, setDocDept] = useState(
    departments[0]?.name ?? "General Medicine"
  );
  const [docFee, setDocFee] = useState("500");
  const [docWindow, setDocWindow] = useState("09:00–17:00");

  // Add user modal
  const [userModal, setUserModal] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState<UserRole>("Reception");
  const [userDept, setUserDept] = useState("Front Office");

  // Add lab test modal
  const [labModal, setLabModal] = useState(false);
  const [labName, setLabName] = useState("");
  const [labCat, setLabCat] = useState("Biochemistry");
  const [labSample, setLabSample] = useState("Blood / Serum");
  const [labPrice, setLabPrice] = useState("450");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const money = (n: number) => formatMoney(n, config.currencySymbol);
  const inputCls = "border-border bg-muted text-foreground";

  const filteredTiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SETUP_TILES.filter(
      (t) =>
        !q ||
        `${t.title} ${t.description} ${t.section}`.toLowerCase().includes(q)
    );
  }, [search]);

  const activeTile = SETUP_TILES.find((t) => t.id === activeTileId) ?? null;

  const downloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      hospital: config,
      departmentsCount: departments.length,
      doctorsCount: doctorsCatalog.length,
      staffUsersCount: staffUsers.length,
      labCatalogCount: labCatalog.length,
      medicinesCount: pharmacyInventory.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.hospitalName.toLowerCase().replaceAll(/\s+/g, "-")}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded full HMS setup backup JSON");
  };

  return (
    <HmsShell
      pageTitle={activeTile ? activeTile.title : "Setup"}
      breadcrumbTrail={
        activeTile ? `Home / Setup › ${activeTile.title}` : "Home / Setup"
      }
      activeNav="setup"
    >
      <motion.div
        key={activeTile ? activeTile.id : "setup-home"}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="mx-auto max-w-[1440px] space-y-5"
      >
        {!activeTile ? (
          <>
            <div>
              <h1 className="text-[22px] font-bold tracking-[-0.02em] text-foreground">
                Setup
              </h1>
              <p className="text-xs text-muted-foreground">
                Masters, wards and beds, rates, users and settings. Set them up once, use them everywhere. Click a tile to open it.
              </p>
            </div>

            <div className="relative max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find a setup screen"
                className="pl-10"
              />
            </div>

            <div className="space-y-6">
              {SETUP_SECTIONS.map((section) => {
                const tiles = filteredTiles.filter((t) => t.section === section);
                if (tiles.length === 0) return null;
                return (
                  <section key={section} className="space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#2f55c9]">
                      {section}
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                      {tiles.map((tile) => {
                        const Icon = TILE_ICONS[tile.id];
                        return (
                          <button
                            key={tile.id}
                            type="button"
                            onClick={() => setActiveTileId(tile.id)}
                            className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[#2f55c9]"
                          >
                            <div className="flex items-start gap-3.5">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef2fd] text-[#2f55c9]">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div>
                                <div className="text-sm font-bold text-foreground">
                                  {tile.title}
                                </div>
                                <div className="mt-0.5 text-xs text-muted-foreground">
                                  {tile.description}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setActiveTileId(null)}
              className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Setup</span>
            </button>

            {activeTile.id === "wards-beds" && (
              <SetupWardsView onToast={showToast} />
            )}

            {activeTile.id === "hospital-settings" && (
              <SetupSettingsView onToast={showToast} />
            )}

            {activeTile.id === "departments" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">
                    Clinical Departments ({departments.length})
                  </h2>
                  <Button size="sm" onClick={() => setDeptModal(true)}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add department</span>
                  </Button>
                </div>
                <AppTable
                  data={departments}
                  rowKey={(d) => d.id}
                  columns={[
                    { key: "code", header: "Code", render: (d) => <span className="font-mono font-bold">{d.code}</span> },
                    { key: "name", header: "Department", render: (d) => <span className="font-bold">{d.name}</span> },
                    { key: "head", header: "Head of Dept.", render: (d) => d.headDoctor },
                    {
                      key: "status",
                      header: "Status",
                      render: (d) => (
                        <StatusBadge
                          label={d.active ? "Active" : "Inactive"}
                          tone={d.active ? "green" : "slate"}
                        />
                      ),
                    },
                    {
                      key: "act",
                      header: "Toggle",
                      align: "right",
                      render: (d) => (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => toggleDepartmentActive(d.id)}
                        >
                          {d.active ? "Deactivate" : "Activate"}
                        </Button>
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "doctors" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">
                    Doctors &amp; Consultation Tariffs ({doctorsCatalog.length})
                  </h2>
                  <Button size="sm" onClick={() => setDocModal(true)}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add doctor</span>
                  </Button>
                </div>
                <AppTable
                  data={doctorsCatalog}
                  rowKey={(d) => d.id}
                  columns={[
                    { key: "name", header: "Doctor", render: (d) => <span className="font-bold">{d.name}</span> },
                    { key: "dept", header: "Department", render: (d) => d.department },
                    { key: "win", header: "OPD Window", render: (d) => d.opdWindow },
                    { key: "fee", header: "Fee", render: (d) => money(d.consultationFee) },
                    {
                      key: "st",
                      header: "OPD Status",
                      render: (d) => (
                        <StatusBadge
                          label={d.isOnOpd ? "On OPD" : "Scheduled"}
                          tone={d.isOnOpd ? "green" : "slate"}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "rx-templates" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <h2 className="text-base font-bold text-foreground">
                  Prescription Templates ({rxTemplates.length})
                </h2>
                <AppTable
                  data={rxTemplates}
                  rowKey={(t) => t.id}
                  columns={[
                    { key: "name", header: "Template", render: (t) => <span className="font-bold">{t.name}</span> },
                    { key: "items", header: "Medicines", render: (t) => `${t.items.length} medicine(s)` },
                    {
                      key: "scope",
                      header: "Scope",
                      render: (t) => (
                        <StatusBadge label={t.scope} tone={t.scope === "Shared" ? "green" : "blue"} />
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "note-templates" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <h2 className="text-base font-bold text-foreground">
                  Clinical Note Templates ({CLINICAL_NOTE_TEMPLATES.length})
                </h2>
                <AppTable
                  data={CLINICAL_NOTE_TEMPLATES}
                  rowKey={(c) => c.id}
                  columns={[
                    { key: "label", header: "Template", render: (c) => <span className="font-bold">{c.label}</span> },
                    { key: "dept", header: "Department", render: (c) => c.department },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "lab-tests" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">
                    Lab Tests Catalog ({labCatalog.length})
                  </h2>
                  <Button size="sm" onClick={() => setLabModal(true)}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add test</span>
                  </Button>
                </div>
                <AppTable
                  data={labCatalog}
                  rowKey={(t) => t.id}
                  columns={[
                    { key: "name", header: "Investigation", render: (t) => <span className="font-bold">{t.name}</span> },
                    { key: "cat", header: "Category", render: (t) => t.category },
                    { key: "sample", header: "Sample", render: (t) => t.sampleType },
                    { key: "price", header: "Charge", align: "right", render: (t) => money(t.price) },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "medicines" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <h2 className="text-base font-bold text-foreground">
                  Medicine Master ({pharmacyInventory.length})
                </h2>
                <AppTable
                  data={pharmacyInventory}
                  rowKey={(m) => m.id}
                  columns={[
                    { key: "name", header: "Medicine", render: (m) => <span className="font-bold">{m.name}</span> },
                    { key: "gen", header: "Composition", render: (m) => m.generic },
                    { key: "hsn", header: "HSN / GST", render: (m) => `${m.hsn} (${m.gstPercent}%)` },
                    { key: "stock", header: "Stock", render: (m) => `${m.stock} ${m.form}` },
                    { key: "mrp", header: "MRP", align: "right", render: (m) => money(m.mrp) },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "suppliers" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <h2 className="text-base font-bold text-foreground">
                  Registered Suppliers ({suppliers.length})
                </h2>
                <AppTable
                  data={suppliers}
                  rowKey={(s) => s.id}
                  columns={[
                    { key: "name", header: "Supplier", render: (s) => <span className="font-bold">{s.name}</span> },
                    { key: "cat", header: "Category", render: (s) => s.category },
                    { key: "bal", header: "Payable", align: "right", render: (s) => money(s.payableAmount) },
                  ]}
                />
              </div>
            )}

            {(activeTile.id === "product-groups" ||
              activeTile.id === "product-categories" ||
              activeTile.id === "stores") && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3 text-xs">
                <h2 className="text-base font-bold text-foreground">
                  {activeTile.title}
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {(activeTile.id === "product-groups"
                    ? ["Medicines", "Surgical & Consumables", "Linen & Stationery"]
                    : activeTile.id === "product-categories"
                    ? ["Tablet", "Capsule", "Syrup", "Injection", "Gloves & Dressing"]
                    : ["Main Pharmacy (Counter Sale)", "Main Store", "OT Store", "ICU", "Laboratory", "Ward Sub-Store"]
                  ).map((label) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-xl border border-border p-3 font-semibold text-foreground"
                    >
                      <span>{label}</span>
                      <StatusBadge label="Active" tone="green" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(activeTile.id === "hospital-services" ||
              activeTile.id === "service-prices" ||
              activeTile.id === "opd-charges" ||
              activeTile.id === "charge-heads" ||
              activeTile.id === "payment-methods" ||
              activeTile.id === "discount-rules") && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <h2 className="text-base font-bold text-foreground">
                  {activeTile.title}
                </h2>
                {activeTile.id === "payment-methods" ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                    {["Cash", "Card", "UPI", "Cheque"].map((mode) => (
                      <div
                        key={mode}
                        className="flex items-center justify-between rounded-xl border border-border p-3 font-bold"
                      >
                        <span>{mode}</span>
                        <StatusBadge label="Enabled" tone="green" />
                      </div>
                    ))}
                  </div>
                ) : activeTile.id === "discount-rules" ? (
                  <AppTable
                    data={ROLE_PERMISSION_MATRIX}
                    rowKey={(r) => r.role}
                    columns={[
                      { key: "role", header: "Role", render: (r) => <span className="font-bold">{r.role}</span> },
                      { key: "max", header: "Max discount allowed", render: (r) => r.maxDiscount },
                    ]}
                  />
                ) : (
                  <AppTable
                    data={BILLING_SERVICES_MASTER}
                    rowKey={(s) => s.id}
                    columns={[
                      { key: "name", header: "Service", render: (s) => <span className="font-bold">{s.name}</span> },
                      { key: "cat", header: "Charge head", render: (s) => s.category },
                      { key: "gst", header: "GST %", render: (s) => `${s.gstPercent}%` },
                      { key: "rate", header: "Standard tariff", align: "right", render: (s) => money(s.defaultRate) },
                    ]}
                  />
                )}
              </div>
            )}

            {activeTile.id === "users" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">
                    Staff Users ({staffUsers.length})
                  </h2>
                  <Button size="sm" onClick={() => setUserModal(true)}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add staff user</span>
                  </Button>
                </div>
                <AppTable
                  data={staffUsers}
                  rowKey={(u) => u.id}
                  columns={[
                    { key: "name", header: "Name", render: (u) => <span className="font-bold">{u.name}</span> },
                    { key: "email", header: "Login Email", render: (u) => u.email },
                    { key: "role", header: "Role", render: (u) => <StatusBadge label={u.role} tone="purple" /> },
                    { key: "dept", header: "Department", render: (u) => u.department },
                    {
                      key: "st",
                      header: "Status",
                      render: (u) => (
                        <StatusBadge label={u.active ? "Active" : "Suspended"} tone={u.active ? "green" : "red"} />
                      ),
                    },
                    {
                      key: "act",
                      header: "Action",
                      align: "right",
                      render: (u) => (
                        <Button variant="secondary" size="sm" onClick={() => toggleStaffUserActive(u.id)}>
                          {u.active ? "Suspend" : "Enable"}
                        </Button>
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "roles-permissions" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <h2 className="text-base font-bold text-foreground">
                  Roles &amp; Permissions Matrix
                </h2>
                <AppTable
                  data={ROLE_PERMISSION_MATRIX}
                  rowKey={(r) => r.role}
                  columns={[
                    { key: "role", header: "Role", render: (r) => <StatusBadge label={r.role} tone="purple" /> },
                    { key: "acc", header: "Modules & Permissions", render: (r) => r.access },
                    { key: "disc", header: "Discount Ceiling", render: (r) => r.maxDiscount },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "audit-log" && (
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
                <h2 className="text-base font-bold text-foreground">
                  System Audit Log
                </h2>
                <AppTable
                  data={RECENT_ACTIVITY}
                  rowKey={(a) => a.id}
                  columns={[
                    { key: "act", header: "Event", render: (a) => <span className="font-bold">{a.action}</span> },
                    { key: "mod", header: "Module", render: (a) => a.module },
                    { key: "det", header: "Detail", render: (a) => a.detail ?? "—" },
                    { key: "actor", header: "Actor", render: (a) => a.actor },
                    { key: "ts", header: "Timestamp", render: (a) => a.timestamp },
                  ]}
                />
              </div>
            )}

            {activeTile.id === "backup-restore" && (
              <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-4 text-xs">
                <h2 className="text-base font-bold text-foreground">
                  Backup &amp; Restore
                </h2>
                <p className="text-muted-foreground">
                  Export a complete JSON snapshot of hospital configuration, masters, prefixes, and live directory state.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={downloadBackup} className="gap-2 rounded-xl">
                    <DatabaseBackup className="h-4 w-4" />
                    <span>Download HMS Backup JSON</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Add Department Modal */}
      {deptModal && (
        <AppFormModal
          open
          onClose={() => setDeptModal(false)}
          title="Add department"
          maxWidth="max-w-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!deptName.trim() || !deptCode.trim()) return;
              addDepartment({
                name: deptName.trim(),
                code: deptCode.trim().toUpperCase(),
                headDoctor: deptHead.trim() || doctorsCatalog[0]?.name || "TBA",
                active: true,
              });
              setDeptName("");
              setDeptCode("");
              setDeptHead("");
              setDeptModal(false);
              showToast(`Added department ${deptName}`);
            }}
            className="space-y-3 p-5 text-xs"
          >
            <Input required value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="Department name *" className={inputCls} />
            <Input required value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="Short code (e.g. CARD) *" className={inputCls} />
            <Input value={deptHead} onChange={(e) => setDeptHead(e.target.value)} placeholder="Head doctor" className={inputCls} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeptModal(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </AppFormModal>
      )}

      {/* Add Doctor Modal */}
      {docModal && (
        <AppFormModal
          open
          onClose={() => setDocModal(false)}
          title="Add doctor"
          maxWidth="max-w-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!docName.trim()) return;
              addDoctorProfile({
                name: docName.trim(),
                department: docDept,
                isOnOpd: true,
                opdBadge: "On OPD today",
                opdWindow: docWindow,
                consultationFee: Number(docFee) || 500,
              });
              setDocName("");
              setDocModal(false);
              showToast(`Added ${docName}`);
            }}
            className="space-y-3 p-5 text-xs"
          >
            <Input required value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Doctor name *" className={inputCls} />
            <SelectField label="Department" value={docDept} placeholder="" onChange={setDocDept} options={departments.map((d) => d.name)} />
            <Input value={docWindow} onChange={(e) => setDocWindow(e.target.value)} placeholder="OPD Window" className={inputCls} />
            <Input type="number" min={0} value={docFee} onChange={(e) => setDocFee(e.target.value)} placeholder="Consultation fee" className={inputCls} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDocModal(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </AppFormModal>
      )}

      {/* Add User Modal */}
      {userModal && (
        <AppFormModal
          open
          onClose={() => setUserModal(false)}
          title="Add staff user"
          maxWidth="max-w-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!userName.trim() || !userEmail.trim()) return;
              addStaffUser({
                name: userName.trim(),
                email: userEmail.trim(),
                role: userRole,
                department: userDept,
                active: true,
              });
              setUserName("");
              setUserEmail("");
              setUserModal(false);
              showToast(`Added user ${userName}`);
            }}
            className="space-y-3 p-5 text-xs"
          >
            <Input required value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Full name *" className={inputCls} />
            <Input required type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="Email *" className={inputCls} />
            <SelectField
              label="Role"
              value={userRole}
              placeholder=""
              onChange={(v) => setUserRole(v as UserRole)}
              options={["Super Admin", "Doctor", "Reception", "Nurse", "Lab", "Pharmacist"]}
            />
            <Input value={userDept} onChange={(e) => setUserDept(e.target.value)} placeholder="Department" className={inputCls} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setUserModal(false)}>Cancel</Button>
              <Button type="submit">Create user</Button>
            </div>
          </form>
        </AppFormModal>
      )}

      {/* Add Lab Test Modal */}
      {labModal && (
        <AppFormModal
          open
          onClose={() => setLabModal(false)}
          title="Add lab test"
          maxWidth="max-w-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!labName.trim()) return;
              addLabCatalogTest({
                name: labName.trim(),
                category: labCat,
                sampleType: labSample,
                price: Number(labPrice) || 400,
              });
              setLabName("");
              setLabModal(false);
              showToast(`Added ${labName} to Lab catalog`);
            }}
            className="space-y-3 p-5 text-xs"
          >
            <Input required value={labName} onChange={(e) => setLabName(e.target.value)} placeholder="Test name *" className={inputCls} />
            <Input value={labCat} onChange={(e) => setLabCat(e.target.value)} placeholder="Category" className={inputCls} />
            <Input value={labSample} onChange={(e) => setLabSample(e.target.value)} placeholder="Sample type" className={inputCls} />
            <Input type="number" min={0} value={labPrice} onChange={(e) => setLabPrice(e.target.value)} placeholder="Charge" className={inputCls} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setLabModal(false)}>Cancel</Button>
              <Button type="submit">Add test</Button>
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
          <CheckCircle2 className="h-4 w-4 text-[#b3f6ff]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </HmsShell>
  );
}

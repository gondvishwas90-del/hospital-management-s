"use client";

import React, { useState } from "react";
import {
  BedDouble,
  Building2,
  Check,
  CheckCircle2,
  Hash,
  Palette,
  Pill,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Users,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { AppTable } from "@/components/data-table/app-table";
import { FormSection, SelectField } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
import { Input } from "@/components/ui/input";
import { HMS_ACCENTS } from "@/contexts/hms-context";
import { useSetup } from "@/features/setup/hooks/use-setup";
import type { SetupTabId } from "@/features/setup/types/setup.types";
import { SETUP_CHECKLIST } from "@/lib/constants/hms-constants";
import { CLINICAL_NOTE_TEMPLATES, IPD_WARD_DEFINITIONS } from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";
import type { UserRole } from "@/types/hms.types";

export function SetupModule() {
  const {
    config,
    updateConfig,
    locale,
    setLocale,
    theme,
    setTheme,
    accent,
    setAccent,
    departments,
    doctorsCatalog,
    staffUsers,
    rxTemplates,
    labCatalog,
    addDepartment,
    toggleDepartmentActive,
    addDoctorProfile,
    addStaffUser,
    toggleStaffUserActive,
  } = useSetup();

  const [activeTab, setActiveTab] = useState<SetupTabId>("profile");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add department modal
  const [deptModal, setDeptModal] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [deptHead, setDeptHead] = useState("");

  // Add doctor modal
  const [docModal, setDocModal] = useState(false);
  const [docName, setDocName] = useState("");
  const [docDept, setDocDept] = useState(departments[0]?.name ?? "General Medicine");
  const [docFee, setDocFee] = useState("500");
  const [docWindow, setDocWindow] = useState("09:00–17:00");

  // Add user modal
  const [userModal, setUserModal] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState<UserRole>("Reception");
  const [userDept, setUserDept] = useState("Front Office");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const money = (n: number) => formatMoney(n, config.currencySymbol);
  const inputCls = "border-border bg-muted text-foreground";

  return (
    <HmsShell
      pageTitle="Setup"
      breadcrumbTrail="Setup / Hospital Configuration & Masters"
      activeNav="setup"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Hospital Setup & Master Configuration"
          subtitle="Live 100% configurable branding, numbering prefixes, currency, schedules, clinical templates, wards & RBAC"
        />

        {/* 12/12 Checklist Hero */}
        <div className="fy-hero flex flex-wrap items-center justify-between gap-4 rounded-[22px] p-5 text-white">
          <div>
            <div className="text-lg font-bold">
              Setup checklist: {SETUP_CHECKLIST.filter((s) => s.completed).length}/
              {SETUP_CHECKLIST.length} complete
            </div>
            <p className="mt-1 text-xs text-white/85">
              Changes to Hospital Name, Currency, Prefixes, Schedule, or Theme apply immediately across all modules.
            </p>
          </div>
          <span className="rounded-full bg-[#cdeedb]/25 px-4 py-1.5 text-xs font-bold text-[#cdeedb]">
            Live Config Sync Active
          </span>
        </div>

        <SegmentedTabs
          id="hms-setup-tabs"
          label="Setup categories"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: "profile", label: "Hospital Profile", icon: <Building2 className="h-3.5 w-3.5" /> },
            { id: "departments", label: "Departments", icon: <SlidersHorizontal className="h-3.5 w-3.5" /> },
            { id: "doctors", label: "Doctors & Fees", icon: <Stethoscope className="h-3.5 w-3.5" /> },
            { id: "wards", label: "Wards & Beds", icon: <BedDouble className="h-3.5 w-3.5" /> },
            { id: "clinical", label: "Rx & Lab Masters", icon: <Pill className="h-3.5 w-3.5" /> },
            { id: "numbering", label: "Numbering & Currency", icon: <Hash className="h-3.5 w-3.5" /> },
            { id: "users", label: "Users & Roles", icon: <Users className="h-3.5 w-3.5" /> },
            { id: "appearance", label: "Theme & Language", icon: <Palette className="h-3.5 w-3.5" /> },
          ]}
        />

        {/* PROFILE & ADMIN */}
        {activeTab === "profile" && (
          <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-5 text-xs">
            <FormSection title="Hospital identity & administrator" icon={<Building2 className="h-4 w-4" />}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    Short Brand Name (Sidebar / Receipts)
                  </label>
                  <Input
                    className={inputCls}
                    value={config.hospitalName}
                    onChange={(e) => updateConfig({ hospitalName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    Full Hospital Name
                  </label>
                  <Input
                    className={inputCls}
                    value={config.hospitalFullName}
                    onChange={(e) => updateConfig({ hospitalFullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    Admin Display Name
                  </label>
                  <Input
                    className={inputCls}
                    value={config.adminName}
                    onChange={(e) => updateConfig({ adminName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    Admin Email
                  </label>
                  <Input
                    className={inputCls}
                    value={config.adminEmail}
                    onChange={(e) => updateConfig({ adminEmail: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    Admin Role Badge
                  </label>
                  <Input
                    className={inputCls}
                    value={config.adminRole}
                    onChange={(e) => updateConfig({ adminRole: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => showToast("Hospital profile saved live")}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Save profile</span>
                </Button>
              </div>
            </FormSection>
          </div>
        )}

        {/* DEPARTMENTS */}
        {activeTab === "departments" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">
                Clinical Departments ({departments.length})
              </h3>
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

        {/* DOCTORS */}
        {activeTab === "doctors" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">
                Doctors &amp; Consultation Tariffs ({doctorsCatalog.length})
              </h3>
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

        {/* WARDS & BEDS */}
        {activeTab === "wards" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <h3 className="text-sm font-bold text-foreground">
              Wards &amp; Bed Masters (25 Beds Total)
            </h3>
            <AppTable
              data={IPD_WARD_DEFINITIONS}
              rowKey={(w) => w.id}
              columns={[
                { key: "name", header: "Ward Name", render: (w) => <span className="font-bold">{w.name}</span> },
                { key: "type", header: "Type", render: (w) => w.type },
                { key: "floor", header: "Floor", render: (w) => w.floor },
                { key: "rate", header: "Daily Rate", render: (w) => money(w.dailyRate) },
                { key: "beds", header: "Beds", render: (w) => `${w.beds.length} (${w.beds.join(", ")})` },
              ]}
            />
          </div>
        )}

        {/* CLINICAL MASTERS (RX TEMPLATES, NOTE TEMPLATES, LAB TESTS) */}
        {activeTab === "clinical" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
              <h3 className="text-sm font-bold text-foreground">
                Prescription Templates ({rxTemplates.length})
              </h3>
              <div className="max-h-96 divide-y divide-border/70 overflow-y-auto text-xs">
                {rxTemplates.map((t) => (
                  <div key={t.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-bold text-foreground">{t.name}</div>
                      <div className="text-muted-foreground">
                        {t.items.length} medicine(s)
                      </div>
                    </div>
                    <StatusBadge
                      label={t.scope}
                      tone={t.scope === "Shared" ? "green" : "blue"}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <h3 className="text-sm font-bold text-foreground">
                  Clinical Note Templates ({CLINICAL_NOTE_TEMPLATES.length})
                </h3>
                <div className="divide-y divide-border/70 text-xs">
                  {CLINICAL_NOTE_TEMPLATES.map((c) => (
                    <div key={c.id} className="py-2.5">
                      <div className="font-bold text-foreground">{c.label}</div>
                      <div className="text-muted-foreground">{c.department}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
                <h3 className="text-sm font-bold text-foreground">
                  Lab Test Catalog ({labCatalog.length})
                </h3>
                <div className="divide-y divide-border/70 text-xs">
                  {labCatalog.map((t) => (
                    <div key={t.id} className="flex items-center justify-between py-2">
                      <span className="font-semibold text-foreground">{t.name}</span>
                      <span className="font-bold text-[var(--fy-text)]">{money(t.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NUMBERING, SCHEDULE & CURRENCY */}
        {activeTab === "numbering" && (
          <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-5 text-xs">
            <FormSection title="Document prefixes, OPD slot window & currency" icon={<Hash className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {(
                  [
                    { key: "uhidPrefix", label: "UHID Prefix" },
                    { key: "tokenPrefix", label: "Token Prefix" },
                    { key: "visitPrefix", label: "OPD Visit Prefix" },
                    { key: "ipdPrefix", label: "IPD Prefix" },
                    { key: "labPrefix", label: "Lab Order Prefix" },
                    { key: "billPrefix", label: "Bill Prefix" },
                    { key: "receiptPrefix", label: "Receipt Prefix" },
                    { key: "currencySymbol", label: "Currency Symbol" },
                  ] as const
                ).map((f) => (
                  <div key={f.key}>
                    <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                      {f.label}
                    </label>
                    <Input
                      className={inputCls}
                      value={config[f.key]}
                      onChange={(e) => updateConfig({ [f.key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    OPD Start Hour (0–23)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    className={inputCls}
                    value={config.opdStartHour}
                    onChange={(e) =>
                      updateConfig({ opdStartHour: Number(e.target.value) || 9 })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    OPD End Hour (1–24)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={24}
                    className={inputCls}
                    value={config.opdEndHour}
                    onChange={(e) =>
                      updateConfig({ opdEndHour: Number(e.target.value) || 20 })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    Slot Interval (minutes)
                  </label>
                  <Input
                    type="number"
                    min={5}
                    max={60}
                    className={inputCls}
                    value={config.opdSlotMinutes}
                    onChange={(e) =>
                      updateConfig({ opdSlotMinutes: Number(e.target.value) || 15 })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => showToast("Numbering & schedule rules updated live")}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Apply configuration</span>
                </Button>
              </div>
            </FormSection>
          </div>
        )}

        {/* USERS & RBAC */}
        {activeTab === "users" && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--fy-mark)]" />
                <h3 className="text-sm font-bold text-foreground">
                  Staff Users &amp; Roles ({staffUsers.length})
                </h3>
              </div>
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
                    <StatusBadge
                      label={u.active ? "Active" : "Suspended"}
                      tone={u.active ? "green" : "red"}
                    />
                  ),
                },
                {
                  key: "act",
                  header: "Action",
                  align: "right",
                  render: (u) => (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleStaffUserActive(u.id)}
                    >
                      {u.active ? "Suspend" : "Enable"}
                    </Button>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* APPEARANCE & BILINGUAL */}
        {activeTab === "appearance" && (
          <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
            <FormSection title="Fernly Theme & Accent Color" icon={<Palette className="h-4 w-4" />}>
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <div className="mb-1.5 font-semibold text-foreground">Surface Mode</div>
                  <div className="inline-flex rounded-full bg-muted p-1 font-semibold">
                    {(["light", "dark"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setTheme(m);
                          updateConfig({ defaultTheme: m });
                        }}
                        className={`rounded-full px-4 py-1.5 capitalize transition ${
                          theme === m ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 font-semibold text-foreground">Accent Mix (`--fy-a`)</div>
                  <div className="flex items-center gap-2.5">
                    {HMS_ACCENTS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setAccent(a.id);
                          updateConfig({ defaultAccent: a.id });
                        }}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-white transition ${
                          accent === a.id ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : "opacity-80"
                        }`}
                        style={{ background: a.id }}
                        title={a.label}
                      >
                        {accent === a.id && <Check className="h-4 w-4" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 font-semibold text-foreground">Interface Language</div>
                  <div className="inline-flex rounded-full bg-muted p-1 font-semibold">
                    {(
                      [
                        { id: "en", label: "English" },
                        { id: "mr", label: "मराठी" },
                      ] as const
                    ).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          setLocale(l.id);
                          updateConfig({ defaultLocale: l.id });
                        }}
                        className={`rounded-full px-4 py-1.5 transition ${
                          locale === l.id ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </FormSection>
          </div>
        )}
      </div>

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

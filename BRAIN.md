# BRAIN.md — HMS (Hospital Management System)

> Living project brain & technical memory. Update this file alongside `docs/` whenever modules, data models, routes, or architecture rules evolve.

---

## 1. Project Identity & Setup

- **Brand Name**: **HMS** (Hospital Management System) — 100% configurable via `src/lib/config/hospital-config.ts` (`DEFAULT_HOSPITAL_CONFIG` & runtime `HmsContext.config`)
- **Target UX Reference**: Clean-room replication of `https://sanehospital-f7685.web.app/` adapted to configurable **HMS** branding (`config.adminEmail`, `config.uhidPrefix`, `config.tokenPrefix`, `config.currencySymbol`, `config.opdStartHour/EndHour/SlotMinutes`).
- **GitHub Repository**: `https://github.com/gondvishwas90-del/hospital-management-s.git` (`main` branch)
- **Tech Stack**:
  - Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`)
  - React `19.3.1` + TypeScript (`strict: true`, `@/*` → `./src/*`)
  - Tailwind CSS `4.3.3` + `shadcn/ui` (`components.json`) + `motion` + `lucide-react`
  - Visual Feedback (Dev-only): `agentation` (`3.1.2`) mounted in `src/components/providers/app-providers.tsx` with `endpoint="http://localhost:4747"` + `agentation-mcp` registered in Antigravity MCP config (`C:\Users\User\.gemini\config\mcp_config.json`)
  - Visual Design System: **Fernly + Palette 2** (`#00BCD5` Aqua Cyan primary accent, `#B3F6FF` soft aqua highlights, `#EAF8FF` frost-ice canvas, `#002429` deep ocean teal ink/dark surface in `src/app/globals.css`, `hospital-config.ts`, `hms-context.tsx`, and `preferences-defaults.ts`)
  - Font: `Plus Jakarta Sans` + `Geist Mono`

---

## 2. Architecture & Folder Rules

All engineering rules and folder conventions live in:
- [AGENTS.md](file:///C:/Hospital%20Management%20System/AGENTS.md) (Next.js 16 notices)
- [.agents/AGENTS.md](file:///C:/Hospital%20Management%20System/.agents/AGENTS.md) (Layering, reuse, isolation, verification gate)
- [.agents/rules/folder-structure.md](file:///C:/Hospital%20Management%20System/.agents/rules/folder-structure.md) (Exact `src/` layout & 9 separation-of-concerns rules)
- [.agents/rules/code-reuse.md](file:///C:/Hospital%20Management%20System/.agents/rules/code-reuse.md) & [.agents/rules/bulk-edit-standards.md](file:///C:/Hospital%20Management%20System/.agents/rules/bulk-edit-standards.md)

### Strict Data Flow
```text
src/app/dashboard/<module>/page.tsx  (Thin route orchestration)
  -> _components/ or Feature View    (UI layout)
  -> src/features/<module>/hooks/    (State & orchestration)
  -> src/features/<module>/services/ (Pure domain logic, filters, mappers)
  -> src/features/<module>/api/      (Typed API adapter)
  -> src/lib/api/client.ts           (Global HTTP client)
  -> src/types/ & src/lib/           (Shared types, validators, date-utils)
```

---

## 3. Routes & Module Status

| Module | Route(s) | Status | Key Features Built |
| --- | --- | --- | --- |
| **Root / Auth** | `/`, `/login`, `/opengraph-image`, `/twitter-image` | **Done** | `/` redirects to `/dashboard`; `/login` sign-in screen; `1200×630` dynamic OG/Twitter card + metadata |
| **App Shell** | `src/app/dashboard/_components/` | **Done** | Fernly floating sidebar & header, collapsible + mobile drawer + mobile bottom tab bar, breadcrumb header, `Ctrl+K` global search, date pill, sync badge, Help (`?`) with Theme Light/Dark, `--fy-a` accent picker (`Forest`, `Ocean`, `Teal`, `Ember`), **English / मराठी** switch & tour, Status Bell (`67`), User menu (`Change password`, `Sign out`), `AuditHistoryDrawer` |
| **Dashboard** | `/dashboard` | **Done** | `Summary` & `Today board` tabs, `PageHeader`, `100%` Setup `12/12` checklist modal, 8 KPI cards (`KpiCard`), 7-day collection pill-bar chart, IPD semi-gauge (25 beds / 4 wards), Doctor queue `AppTable` (7 doctors, 6 depts), Recent activity & `AuditHistoryDrawer`, Low-stock alerts |
| **Reception** | `/dashboard/reception`, `/dashboard/reception/new` | **Done** | 4 tabs powered by `MetricStrip`, `FilterToolbar`, `AppTable`, `FormSection`, `SelectField`: `Desk` (6 mini stats, Find patient, Appointments today, Live OPD queue), `Appointments` (10 status cards, 7 sub-tabs, `Alt+←/→/N`, configurable OPD slot grid), `OPD Queue` (5 KPIs, doctor tabs, 7 status pills, token lifecycle & fee collection), `Patients` (5 KPIs, filters, `AppTable` directory), 7-section `Register new patient` |
| **Doctor** | `/dashboard/doctor` | **Done** | 2 tabs (`My Queue` & `Ward Rounds`): single-doctor switcher, queue `MetricStrip`, Hero `NEXT PATIENT`/`IN CONSULTATION` card, full 7-card Consultation Workspace (`Vitals`, `Complaint & Exam` + EN/MR/HI dictation & quick clinical templates, `Diagnosis` autocomplete ranking 14 Rx templates, `Prescription` medicine stock search/save template, `Scanned Rx` 0–5 images, `Investigations` Routine/Urgent/STAT `LAB2026-xxxxx`, `Follow-up` & `IPD admission` switch), `History` drawer, `Transfer` modal, `Print Rx` completion flow, and `Ward Rounds` (`4` seeded IPD ward patients, vitals alerts, `Open chart`, `Send indent`, `Discharge summary`, `Mark visited`) |
| **IPD** | `/dashboard/ipd` | **Done** | 3 top sections (`Nursing Station`, `In-patients`, `Duty Roster`): `Nursing Station` (Day shift hero banner, `All in-patients`, `Rounds today`, `Ward indents` `IND2026-xxxxx`, inline `Vitals & visit` screen), `In-patients` (`Wards` & 25-bed drill-down board across `General Ward`/`Semi-Private`/`Private`/`ICU`, `Requests` synced from Doctor IPD admission toggle, `In-patients` & `Discharged` `AppTable`s, `Admit patient` bed picker + `Alt+1..4`/`Alt+N`), `Full IPD record` 5 tabs (`Billing` + category charges, `Notes`, `Vitals`, `Treatment` direct issue + indents, `Discharge` summary & final bill + `Transfer bed`), and `Duty Roster` (7-day Day/Night/Off matrix & `Auto-assign`) |
| **Billing & Accounts** | `/dashboard/billing` | **Done** | Dedicated Billing Shell (`Dashboard`, `Today` Cash desk 4-column board with `Close counter` & `Closing history`, `New bill` + Drafts, `Money in / out`, `Reports` with `44`-report directory + interactive Report Viewer with CSV/Excel/Print/Charts, `Setup` with 11-card Accounts/Parties/Products/Expenses hub & live `Ledgers` Dr/Cr manager, plus expanded `More` accordion with `All bills`, `IPD Billing`, `Outstanding`, `Sale`, `Sale return`, `Purchase` + New purchase, `Purchase return`, `Stock summary`, `Stock movement`, `Stock transfer`) |
| **Medical / Pharmacy** | `/dashboard/pharmacy` | **Done** | Dedicated Pharmacy Workspace Shell (`Dashboard` summary, `Today` Rx queue / IPD indents / bills / held carts, `New sale` Counter POS with F2/F3/F4/F5/F7/F9/Ctrl+S shortcuts & batch picker, `Returns` Sale/IPD/Expiry write-off, `Purchase` invoices/PO/Short book/Supplier dues/Suppliers, `Stock` store filter/Batch & expiry/Reorder/Movement/Transfer, `Reports` 14-report viewer, `Setup` Products/Stores/Counter settings) |
| **Laboratory** | `/dashboard/laboratory` | **Done** | Dedicated Laboratory Workspace Shell (`Dashboard` / *Lab summary* 9-stat hero + 6 stage tiles + Overdue TAT + Critical alerts + QC, `Today` Collect & Receive barcode scanner, `New lab bill` packages & tests, `Results` Enter/Approval/Verified + `LabResultEntryModal` + `CriticalCallModal`, `Reports` 15-report viewer, `Setup`, plus 7 `More` screens: `Histopathology`, `Home collection`, `My visits today`, `Rejected / recollect`, `Critical results`, `Verify a report`, `Report delivery`) |
| **Reports** | `/dashboard/reports` | **Done** | Exact 1-to-1 Hospital Reports Hub (`85` report cards across 14 color-coded categories: `Patients & OPD`, `Billing & collections`, `Sales & purchase`, `Parties`, `Cash & bank`, `IPD & beds`, `Laboratory`, `Pharmacy & stock`, `Pharmacy registers`, `Inventory`, `GST`, `Accounts & GST`, `Administration`, `Charts & trends`) + live interactive Report Viewer with period filters, search, CSV/Excel download & print |
| **Setup** | `/dashboard/setup` | **Done** | Exact 1-to-1 22-tile Setup Hub across 6 sections (`Clinical`, `Wards & Beds`, `Laboratory`, `Medical`, `Billing`, `Administration`) + `Find a setup screen` search + full drill-in sub-views (`SetupWardsView` 25-bed room board, `SetupSettingsView` Profile/Numbering/Currency/Theme/Accent/Language, `Departments`, `Doctors`, `Users & Roles`, `Roles & Permissions`, `Lab Tests`, `Medicines`, `Suppliers`, `Billing Services`, `Audit Log`, `Backup & Restore` JSON export) |

---

## 4. Domain Rules & Operational Conventions

- **UHID Format**: Sequential `HMS000078` → `HMS000087` (seed), new registrations start at `HMS000088+`.
- **OPD Token Format**: Sequential `T-001`, `T-002`, ... with status lifecycle: `waiting` → `in-consultation` → `completed` (or `cancelled`).
- **Doctors Seeded (7 across 6 departments)**:
  - `Dr. Anil Mehta` (General Medicine — On OPD `09:00–20:00`, ₹500)
  - `Dr. Priya Kulkarni` (Pediatrics, ₹500)
  - `Dr. Rahul Deshmukh` (General Surgery, ₹600)
  - `Dr. Sneha Patil` (Orthopedics, ₹600)
  - `Dr. Kavita Joshi` (Obstetrics & Gynecology, ₹600)
  - `Dr. Sameer Shah` (ENT, ₹450)
  - `Narendra` (ENT — On OPD today `09:00–20:00`, ₹450)
- **Live Cross-Module Sync**: Currently powered by `HmsContext` (`src/contexts/hms-context.tsx`) so registering a patient, creating an OPD visit, checking in an appointment, or collecting a fee immediately updates Dashboard KPIs, Doctor Queue table, 7-day Today bar, and `Ctrl+K` search. Future backend swaps in `src/features/<module>/api/` via `src/lib/api/client.ts`.
- **Bilingual Support**: `English` (`en`) and `मराठी` (`mr`) via `src/lib/constants/hms-constants.ts`.

---

## 5. Verification Checklist (Before Every Commit/Push)

1. Update relevant files in `docs/` and `BRAIN.md`.
2. Run `node scripts/verify-structure.mjs`.
3. Run `npx next typegen && npx tsc --noEmit`.
4. Run `npm run lint` and `npm run build` with zero errors.

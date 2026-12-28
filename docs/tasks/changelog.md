# HMS Changelog

## 2026-12-28 — Laboratory, Hospital Reports & Setup Modules Completed (100% Core Modules Done)
- **Laboratory (`/dashboard/laboratory`)**: Seeded 19 `INITIAL_LAB_ORDERS_SEED` orders (3 `Ordered` samples to receive, 9 `Sample Received` pending result entry, 7 `Result Entered` including 2 `Critical` alerts awaiting verification) + parameterized reference bounds (`evaluateLabFlag`) synced with Doctor investigations and Dashboard `Pending lab orders` KPI.
- **Reports (`/dashboard/reports`)**: Added `src/features/reports/` and 6 operational MIS tabs (`Overview`, `OPD & Doctors`, `IPD Occupancy`, `Lab & Pharmacy`, `Revenue & Dues`, `Audit Log`) with CSV export and print support.
- **Setup (`/dashboard/setup`)**: Added `src/features/setup/` and 8 live configuration tabs editing `HospitalConfig` (`hospitalName`, prefixes, currency, OPD hours), `Departments`, `Doctors & Fees`, `Wards & Beds`, `Rx & Lab Masters`, `Users & Roles`, and `Theme & Language` in real time.

## 2026-12-26 — Agentation Dev Feedback & MCP Setup
- Installed `agentation` (`devDependencies`) and wired `<Agentation endpoint="http://localhost:4747" />` (rendered only when `process.env.NODE_ENV === "development"`) inside `src/components/providers/app-providers.tsx`.
- Registered `agentation` MCP server (`cmd /c npx -y agentation-mcp server`) in `C:\Users\User\.gemini\config\mcp_config.json` and ran `npx -y agentation-mcp doctor`.

## 2026-12-26 — Medical / Pharmacy Module (`Pending Rx`, `Ward Indents`, `Counter Sale`, `Stock & Batches`, `Returns`)
- Extended `HospitalConfig`, `src/types/hms.types.ts`, `src/lib/data/hms-seed.ts`, and `HmsContext` with batch-tracked `INITIAL_PHARMACY_INVENTORY` (14 medicines across `Main Pharmacy` & `OT Store` with HSN, MRP, purchase rate, GST%, expiry batches), `7` seeded `INITIAL_PENDING_RX_SEED` rows (`RX2026-00211..00217`), auto-routing of completed Doctor prescriptions into the Pharmacy queue, live `issueWardIndentFromPharmacy`, batch additions, stock adjustments, returns, and live Dashboard KPI sync (`Pending pharmacy Rx`, `Low-stock medicines`).
- Added `src/features/pharmacy/` (`types`, `services`, `hooks`) and `src/app/dashboard/pharmacy/` route UI (`PharmacyModule`, `RxQueueTab`, `DispenseRxModal`, `PharmacyIndentsTab`, `StockBatchesTab`, `CounterAndReturnsTab`).

## 2026-12-26 — Billing & Accounts Full Suite (`Reports`, `Setup`, `Cash Desk`, `Sales & Purchase`, `Stock`)
- Upgraded `Today` (`today-tab.tsx`) to the 4-column Cash Desk (`Bills to collect`, `IPD final bill / discharge`, `Refunds awaiting approval`, `My counter today` with `Close counter` & `Closing history` drawer).
- Added `BillingReportsTab` (`billing-reports-tab.tsx`) with `COLLECTIONS`/`BOOKS`/`GST` Overview hub, `44`-report searchable directory (`BILLING_REPORTS_CATALOG`), and interactive Report Viewer (date preset chips, collapsible bar chart, CSV/Excel download, Print, and totals row).
- Added `BillingSetupTab` (`billing-setup-tab.tsx`) with 11-card Accounts Setup hub (`Account groups`, `Ledgers` + custom `+ Add ledger` modal, `Cash & bank`, `Customers`, `Suppliers`, `Products` GST/HSN, `Stores`, `Expense categories`).
- Added `SalesPurchaseStockViews` (`sales-purchase-views.tsx`) for `Sale`, `Sale return`, `Purchase` (with `+ New purchase`), `Purchase return`, `Stock summary`, `Stock movement`, and `Stock transfer`, wired into the `BillingShell` `More` accordion.

## 2026-12-26 — Billing & Accounts Module (Core Workspace, Dashboard, Today, New Bill, Money In/Out)
- Extended `HospitalConfig`, `src/types/hms.types.ts`, `src/lib/data/hms-seed.ts`, and `HmsContext` with live Bills/Drafts (`BL2026-xxxxx`), Receipts (`RC2026-xxxxx`), Expenses (`EXP2026-xxxxx`), Supplier Payables, Cash in Hand, Bank & Digital Receipts balance, Contra (`CNT2026-xxxxx`), and Journal (`JRN2026-xxxxx`) accounting state synced with Patient `balanceDue`, Dashboard collections, and IPD advances.
- Added `src/features/billing/` (`types`, `services`, `hooks`) and `src/app/dashboard/billing/` route UI featuring the dedicated Billing workspace shell (`BillingShell` with `More` accordion & `Back to hospital`), `BillingDashboardTab`, `TodayTab`, `NewBillTab` (including `Bill against` OPD encounters & `Drafts`), `MoneyInOutTabView` (`Receipt`, `Payment`, `Expense`, `Contra`, `Journal`), and live `All bills` / `IPD Billing` / `Outstanding` views.

## 2026-12-26 — IPD Module Implementation (`Nursing Station`, `In-patients`, `Duty Roster`)
- Extended `HospitalConfig`, `src/types/hms.types.ts`, `src/lib/data/hms-seed.ts`, and `HmsContext` with `IPD_WARD_DEFINITIONS` (25 beds across `General Ward`, `Semi-Private Ward`, `Private Rooms`, `ICU`), `INITIAL_NURSES` + `ROSTER_DAYS`, IPD billing/charge categories, treatment direct issues, ward indents (`IND2026-xxxxx`), admission/transfer/discharge billing settlement, and nurse roster management.
- Added `src/features/ipd/` (`types`, `services`, `hooks`) and `src/app/dashboard/ipd/` route UI (`IpdModule`, `NursingStationTab`, `InpatientsTab`, `DutyRosterTab`, `FullIpdRecordView`, `VitalsVisitView`, `IpdModals`).
- Synced IPD Admission Requests directly from Doctor Consultation Workspace and Ward Round charts across `Doctor`, `IPD`, and `Dashboard`.

## 2026-12-26 — Doctor Module Implementation (`My Queue`, Consultation Workspace, `Ward Rounds`)
- Extended `HospitalConfig`, `src/types/hms.types.ts`, `src/lib/data/hms-seed.ts`, and `HmsContext` with full Doctor consultation records, 14 Prescription Templates, Lab Orders (`LAB2026-xxxxx`), Medicines & Diagnoses catalogs, IPD Admission Requests, and 4 seeded IPD Ward Patients.
- Added `src/features/doctor/` (`types`, `services`, `hooks`, `utils`) and `src/app/dashboard/doctor/` route UI (`DoctorModule`, `MyQueueTab`, `ConsultationWorkspace`, `ConsultationModals`, `WardRoundsTab`, `WardChartView`) reusing `PageHeader`, `MetricStrip`, `AppTable`, `AppDrawer`, `AppFormModal`, `StatusBadge`, `PriorityBadge`, `FormSection`, `SelectField`, and `SegmentedTabs`.
- Wired bidirectional live sync across Reception OPD visits/check-ins, Doctor consultations/completions/transfers, and Dashboard KPI/queue summaries.

## 2026-12-26 — 100% Configurable Architecture & Canonical Shared Primitives
- Created `src/lib/config/hospital-config.ts` (`HospitalConfig`, `DEFAULT_HOSPITAL_CONFIG`) and wired `config` + `updateConfig` into `HmsContext` (`useHms`, `useDashboardSummary`, `useReception`), replacing hardcoded hospital name, admin identity/email, currency symbol (`formatMoney`), UHID/token prefixes (`formatUhid`, `formatToken`), OPD schedule hours/slot intervals, and default theme/accent/locale across Login, Shell, Modals, Dashboard, and Reception.
- Created canonical reusable UI primitives: `MetricStrip` (`src/components/metrics/metric-strip.tsx`), `FilterToolbar` (`src/components/shared/filter-toolbar.tsx`), `AppTable` (`src/components/data-table/app-table.tsx`), `AppDrawer` (`src/components/shared/app-drawer.tsx`), `AuditHistoryDrawer` (`src/components/shared/audit-history-drawer.tsx`), `PriorityBadge` (`src/components/shared/priority-badge.tsx`), `BulkEditToolbar` (`src/components/shared/bulk-edit-standard.tsx`), and `FormSection`/`SelectField` (`src/components/forms/form-fields.tsx`).
- Refactored `HmsShell`, `HmsModals`, `LoginPage`, `DashboardView`, `ReceptionDeskTab`, `AppointmentsTab`, `OpdQueueTab`, `PatientsTab`, `RegisterPatientView`, and `ReceptionModals` to reuse these shared primitives with zero duplicated stat strips, filter bars, raw tables, or form sections.

## 2026-12-26 — Fernly Design System Integration
- Installed `motion` and initialized `components.json` with `src/components/ui/fernly-project-dashboard.tsx`.
- Restyled the HMS Shell (`HmsShell`), `KpiCard`, `PageHeader`, `Button`, `DashboardView`, and all `Reception` views using Fernly's floating rounded `#e9ebe9`/`#f5f6f5`/`#fdfdfc` (Light) and `#0a0e0b`/`#111712`/`#172019` (Dark) visual system, `--fy-a` dynamic accent mixing (`Forest`, `Ocean`, `Teal`, `Ember`), `RiseTitle`, `CountUp`, `SegmentedTabs`, `MagneticButton`, `fy-hero`, `fy-swirl`, and `fy-hatch` visuals while preserving 100% of HMS data and workflows.

## 2026-12-26 — Project Brain & Folder Structure Rule
- Added `.agents/rules/folder-structure.md` documenting the canonical Next.js App Router + TypeScript tree and 9 architecture rules.
- Added root `BRAIN.md` as the living project memory (routes, module status, data conventions, and verification gate).

## 2026-12-26 — Architecture Cleanup & `src/` Restructure
- Reorganized project into `.agents/`, `docs/`, `e2e/`, `scripts/`, and `src/` with `@/* -> ./src/*`.
- Created domain-agnostic UI primitives (`src/components/ui/`), shared components (`src/components/shared/`), and canonical `KpiCard`.
- Extracted domain logic into `src/features/dashboard/` and `src/features/reception/`.
- Moved App Router routes under `src/app/dashboard/*` with thin `page.tsx` orchestration and `_components/` sub-view grouping.

# HMS Changelog

## 2026-12-28 — Diagonal Workspace Wipe & Screen Enter Transitions
- **Cinematic Opening Splash Wipe (`src/components/providers/workspace-wipe-transition.tsx`, `src/components/providers/app-providers.tsx`)**: Upgraded the `/dashboard/pharmacy`, `/dashboard/billing`, `/dashboard/laboratory`, and `/dashboard/preferences` opening wipe into a cinematic `1.72s` sequence featuring a velvety `ellipse` sweep (`0.68s`), ambient radial studio aura, expanding halo ring, `68×68` glowing emblem with specular light sweep, staggered title/subtitle reveal, luminous `#00BCD5` → `#B3F6FF` progress bar (`1.08s`), and gentle scale/opacity dissolve (`1 -> 1.03`, `0.52s`) into the live workspace. Exit back to `/dashboard` stays instant with no curtain. Respects `reducedMotion`.
- **Workspace, Settings & Setup Inner Transitions (`src/components/shared/module-workspace-shell.tsx`, `src/app/dashboard/billing/_components/shared/billing-shell.tsx`, `src/app/dashboard/setup/_components/shared/setup-module.tsx`)**: Added smooth vertical fade/slide (`opacity: 0, y: 10` → `1, 0`) keyed by active screen across Pharmacy, Laboratory, Settings (`preferences`), Billing, and Setup (matching the reference inner cross-fade for Setup).

## 2026-12-28 — Global Palette 2 Integration (`#00BCD5`, `#B3F6FF`, `#EAF8FF`, `#002429`)
- Applied user-selected **Palette 2** across Light Mode, Dark Mode, Hero gradients, Primary buttons, Soft highlights/badges, OG/Twitter share image, and all 11 HMS modules:
  - `#00BCD5` (`--fy-a` Aqua Cyan default accent in `globals.css`, `hospital-config.ts`, `hms-context.tsx`, `preferences-defaults.ts`, and `preferences-context.tsx`).
  - `#B3F6FF` (soft aqua tints, active highlights, hero sublabels, and toast icons across all modules).
  - `#EAF8FF` (frost-ice outer canvas background, crisp primary foregrounds, and dark-mode text).
  - `#002429` (deep ocean teal foreground ink in Light mode, gradient anchor for `.fy-primary`/`.fy-hero`/`.fy-swirl`, and Dark mode muted surface).
- Removed the redundant bottom `.fy-swirl` Setup card from `HmsShell` sidebar per user UI feedback.

## 2026-12-28 — Global User Preferences & Settings Center (`/dashboard/preferences`)
- **Persisted Per-User Preferences Engine (`src/contexts/preferences-context.tsx`, `src/types/preferences.types.ts`, `src/lib/constants/preferences-defaults.ts`)**: Built global, refresh-free preferences persisted per signed-in user in `localStorage` with Auto-Save, Live Preview, Save/Cancel, Restore Previous, Reset to Default, WCAG contrast calculation (`getContrastTextHex`), Web Audio notification chime, browser Push Notification trigger, and global inactivity Session Timeout watcher.
- **Global Shell, CSS, Table, Typography & Formatter Integration**:
  - Updated `src/app/layout.tsx` (loading `Plus Jakarta Sans`, `Inter`, `Roboto`), `src/app/globals.css` (global CSS vars & `[data-*]` rules for density, border radius, card/button/input/dropdown/table/checkbox/modal/divider styling, custom background colors/patterns/images, transparent sidebar, high contrast, enhanced focus, color-blind palette, and reduced motion), `src/components/data-table/app-table.tsx`, `src/hooks/use-pagination.ts`, `src/lib/date-utils.ts`, `src/lib/utils.ts`, and `src/lib/constants/hms-constants.ts` (added Hindi `hi` dictionary alongside `en` & `mr`).
  - Wired `HmsShell`, `BillingShell`, `ModuleWorkspaceShell`, `LoginPage`, `DashboardView` (show/hide & rearrange widgets, grid/list layout, default view), and `SetupSettingsView` to follow all General + Personal settings uniformly across the entire HMS.
- **Profile & Settings Center UI (`src/app/dashboard/preferences/`)**: Switched `/dashboard/preferences` to use `ModuleWorkspaceShell` (matching **Laboratory**'s dedicated left sidebar, `Find a setting...` filter, `More` accordion, `← Back to hospital`, `× Close`, and full-width workspace panels without inner duplicate sidebar cards), linked from a dedicated **Settings** button below **Setup** in `HmsShell`. Covers Profile (avatar upload, info, password, logout), General Appearance (8 accents + custom HEX, schedule dark mode, density, radius, card/button/shadow), Layout & Navigation, Typography, Component Styling, Background Customization, Accessibility, Regional Preferences, Dashboard Customization, Table & Data Display, Notification Channels, Privacy & Security, Data & Export Backup, and Help & Support.

## 2026-12-28 — 1-to-1 Playwright Scan & Rebuild of Medical / Pharmacy, Laboratory, Reports & Setup
- **Shared Module Shell (`src/components/shared/module-workspace-shell.tsx`)**: Extracted reusable dedicated dark-sidebar workspace shell (with `Find a screen...`, optional collapsible `More` accordion, mobile drawer, top quick actions, and `← Back to hospital`) shared by **Medical / Pharmacy** and **Laboratory**.
- **Medical / Pharmacy (`/dashboard/pharmacy`)**: Rebuilt 1-to-1 with `PharmacyShell` (`Dashboard` summary, `Today` Rx queue / IPD indents / bills / held carts, `New sale` Counter POS with F2–F9 & Ctrl+S shortcuts + batch picker + hold/recall, `Returns`, `Purchase` entry/PO/Short book/Supplier dues/Suppliers, `Stock` store pills/Batch & expiry/Reorder/Movement/Transfer, `Reports` 14-tile viewer, and `Setup`).
- **Laboratory (`/dashboard/laboratory`)**: Rebuilt 1-to-1 with `ModuleWorkspaceShell` + `More` accordion (`Dashboard` / *Lab summary*, `Today` Collect & Receive barcode scanner, `New lab bill`, `Results` Enter/Approval/Verified + `LabResultEntryModal` + `CriticalCallModal`, `Reports` 15-tile viewer, `Setup`, plus `Histopathology`, `Home collection`, `My visits today`, `Rejected / recollect`, `Critical results`, `Verify a report`, `Report delivery`).
- **Reports (`/dashboard/reports`)**: Rebuilt 1-to-1 as the 85-report Hospital Catalog Hub across 14 categories (`Patients & OPD` through `Charts & trends`) with category filters, search, interactive Report Viewer, CSV/Excel download, and Print.
- **Setup (`/dashboard/setup`)**: Rebuilt 1-to-1 as the 22-tile Setup Hub (`Clinical`, `Wards & Beds`, `Laboratory`, `Medical`, `Billing`, `Administration`) with search, `SetupWardsView`, `SetupSettingsView`, master tables/modals, Roles & Permissions matrix, Audit Log, and Backup JSON export.

## 2026-12-28 — 1-to-1 Playwright Scan & Rebuild of Medical / Pharmacy, Laboratory, Reports & Setup
- **Shared Module Shell (`src/components/shared/module-workspace-shell.tsx`)**: Extracted reusable dedicated dark-sidebar workspace shell (with `Find a screen...`, optional collapsible `More` accordion, mobile drawer, top quick actions, and `← Back to hospital`) shared by **Medical / Pharmacy** and **Laboratory**.
- **Medical / Pharmacy (`/dashboard/pharmacy`)**: Rebuilt 1-to-1 with `PharmacyShell` (`Dashboard` summary, `Today` Rx queue / IPD indents / bills / held carts, `New sale` Counter POS with F2–F9 & Ctrl+S shortcuts + batch picker + hold/recall, `Returns`, `Purchase` entry/PO/Short book/Supplier dues/Suppliers, `Stock` store pills/Batch & expiry/Reorder/Movement/Transfer, `Reports` 14-tile viewer, and `Setup`).
- **Laboratory (`/dashboard/laboratory`)**: Rebuilt 1-to-1 with `ModuleWorkspaceShell` + `More` accordion (`Dashboard` / *Lab summary*, `Today` Collect & Receive barcode scanner, `New lab bill`, `Results` Enter/Approval/Verified + `LabResultEntryModal` + `CriticalCallModal`, `Reports` 15-tile viewer, `Setup`, plus `Histopathology`, `Home collection`, `My visits today`, `Rejected / recollect`, `Critical results`, `Verify a report`, `Report delivery`).
- **Reports (`/dashboard/reports`)**: Rebuilt 1-to-1 as the 85-report Hospital Catalog Hub across 14 categories (`Patients & OPD` through `Charts & trends`) with category filters, search, interactive Report Viewer, CSV/Excel download, and Print.
- **Setup (`/dashboard/setup`)**: Rebuilt 1-to-1 as the 22-tile Setup Hub (`Clinical`, `Wards & Beds`, `Laboratory`, `Medical`, `Billing`, `Administration`) with search, `SetupWardsView`, `SetupSettingsView`, master tables/modals, Roles & Permissions matrix, Audit Log, and Backup JSON export.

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

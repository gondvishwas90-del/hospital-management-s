# Production Folder Structure Rule (Next.js App Router + TypeScript)

Keep every folder domain-agnostic where shared, and keep business logic strictly separated from route pages and UI components.

## Top-Level Structure

```text
project-root/
├── .agents/
│   ├── AGENTS.md                  # Mandatory build, reuse, UI consistency & dependency rules
│   └── rules/                     # Focused rule files (code-reuse.md, bulk-edit-standards.md, folder-structure.md)
├── docs/                          # Living technical knowledge base (update after every task)
│   ├── architecture/              # system-overview.md, data-flow.md, module-map.md, module-dependencies.md
│   ├── backend/                   # routes.md, controllers.md, services.md, api-contracts.md, database.md
│   ├── frontend/                  # pages-routes.md, components.md, forms.md, state-and-hooks.md, ui-patterns.md, api-integration.md
│   ├── shared/                    # README.md, data-model.md, enums-master-data.md, naming-conventions.md
│   └── tasks/                     # changelog.md & implementation plans
├── e2e/                           # End-to-end tests
├── public/                        # Static assets
├── scripts/                       # Utility / maintenance / verification scripts
├── BRAIN.md                       # Living project memory (status, routes, conventions, architecture)
└── src/
    ├── app/                       # Next.js App Router (thin orchestration only)
    │   ├── layout.tsx
    │   ├── login/
    │   ├── api/                   # Route handlers (BFF / proxy endpoints)
    │   └── dashboard/
    │       ├── _components/       # Shell layout (sidebar, header, navigation)
    │       └── <module>/
    │           ├── page.tsx       # Thin route entry (renders feature view)
    │           ├── new/page.tsx
    │           ├── [id]/page.tsx
    │           ├── [id]/edit/page.tsx
    │           ├── bulk-edit/page.tsx      # Optional batch spreadsheet matrix route
    │           ├── reports/page.tsx
    │           ├── settings/page.tsx
    │           └── _components/            # Route-specific UI sections, grouped by sub-view
    │               ├── dashboard/
    │               ├── list/
    │               ├── form/
    │               ├── detail/
    │               └── shared/
    ├── features/                  # Domain-driven business logic (one folder per module)
    │   └── <module>/
    │       ├── api/               # <module>.api.ts (typed API calls using global client)
    │       ├── hooks/             # use-<module>-*.ts (state, fetching, orchestration)
    │       ├── services/          # <module>.service.ts (domain logic, analytics, mappers)
    │       ├── components/        # Reusable domain components shared across routes
    │       ├── types/             # <module>.types.ts (optional domain types)
    │       └── utils/             # Pure helpers, constants, formatters, validators
    ├── components/                # Global reusable UI (domain-agnostic)
    │   ├── ui/                    # Base design-system primitives (Button, Input, Dialog, Sheet, Table, Select, DatePicker, DateStrip, SmartCalendar, Skeleton, Tabs, Badge)
    │   ├── shared/                # Enterprise shared components (PageHeader, AppFormModal, AppDrawer, AppConfirmDeleteDialog, StatusBadge, PriorityBadge, EmptyState, ExportModal, ImportModal, AuditHistoryDrawer, FilterToolbar, BulkEditStandard)
    │   ├── data-table/            # Universal AppTable, toolbar, filter tray, column toggle, pagination
    │   ├── forms/                 # Reusable form wrappers & field groups
    │   ├── dialogs/               # Reusable confirmation & action dialogs
    │   ├── metrics/               # KPI cards & summary strips
    │   ├── auth/                  # Route/permission guards
    │   ├── providers/             # Root app providers
    │   └── kpi-card.tsx           # Single canonical KPI card component
    ├── contexts/                  # Global React contexts (auth, permissions, scope/filters, master data, workflow)
    ├── hooks/                     # Global reusable hooks (debounce, pagination/list state, mobile, scope sync, tab cache, dialogs)
    ├── lib/                       # Core infrastructure & utilities
    │   ├── api/
    │   │   ├── client.ts          # Base HTTP/fetch client
    │   │   ├── axios-client.ts    # Configured Axios instance & interceptors
    │   │   ├── endpoints.ts       # Centralized API endpoint constants
    │   │   ├── headers.ts         # Auth & context header builders
    │   │   ├── error-handler.ts   # Normalized error handling
    │   │   └── success-handler.ts # Normalized response handling
    │   ├── constants/             # App-wide constants & enums
    │   ├── validators/            # Shared validation schemas/helpers
    │   ├── data/                  # Static/seed fallback data (if needed)
    │   ├── date-utils.ts          # Centralized date/time formatting
    │   ├── permission-utils.ts    # RBAC helpers
    │   ├── route-permissions.ts   # Route-to-permission mapping
    │   └── utils.ts               # General helpers (e.g., cn())
    └── types/                     # Global shared TypeScript interfaces & enums
```

## Architecture & Separation-of-Concerns Rules
1. Layering flow: `Route (src/app/dashboard/<module>/page.tsx)` -> `Route UI (_components/)` or `Feature View` -> `Hook (src/features/<module>/hooks/)` -> `Service (src/features/<module>/services/)` -> `API (src/features/<module>/api/)` -> `Global Client (src/lib/api/)` -> `Types & Utils`.
2. Keep `page.tsx` thin — orchestration/Suspense only, no heavy business logic or raw API calls.
3. Reuse priority before creating anything new:
   1) Global shared component/utility (`src/components/ui/`, `src/components/shared/`, `src/lib/`, `src/hooks/`)
   2) Existing reusable code in another feature module
   3) Extend an existing component with optional backwards-compatible props
   4) Create a new file only when nothing reusable exists.
4. Never duplicate global components (no `*V2`, `*New`, `CustomSelect2`, etc.).
5. Never put everything in one giant file — split complex screens into `_components/`, `hooks/`, `services/`, and `utils/`.
6. Keep global UI consistent: reuse a single `PageHeader`, `AppTable`, `KpiCard`, `StatusBadge`, `PriorityBadge`, `AppFormModal`, `AppDrawer`, and centralized `date-utils.ts`.
7. Standardize Bulk Edit & Bulk Delete across modules with a dedicated `/bulk-edit` route, row multi-select checkboxes, confirmation dialog, inline editable grid, dirty-change tracking, and mass-update toolbar.
8. Protect unrelated modules — scope changes strictly to the target module, check reverse dependencies before touching shared files, and preserve API contracts.
9. After every code change, update the relevant `docs/` files and run typecheck + production build (`npx tsc --noEmit` and `npm run build`) with zero errors before finishing.

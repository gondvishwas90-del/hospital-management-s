# HMS System Overview

Next.js App Router + TypeScript Hospital Management System organized into strict layers under `src/`:

- `src/app/` — Thin route entry points (`/` -> `/dashboard`, `/login`, `/dashboard/<module>`) and shell layout (`dashboard/_components/`).
- `src/features/` — Domain-driven modules (`dashboard`, `reception`, `doctor`, `ipd`, `billing`, `pharmacy`, `laboratory`, `reports`, `setup`).
- `src/components/` — Domain-agnostic UI primitives (`ui/`), enterprise shared blocks (`shared/`), and `kpi-card.tsx`.
- `src/contexts/`, `src/hooks/`, `src/lib/`, `src/types/` — Shared infrastructure, RBAC, centralized API client, date utilities, and types.

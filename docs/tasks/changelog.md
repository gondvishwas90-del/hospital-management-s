# HMS Changelog

## 2026-12-26 — Architecture Cleanup & `src/` Restructure
- Reorganized project into `.agents/`, `docs/`, `e2e/`, `scripts/`, and `src/` with `@/* -> ./src/*`.
- Created domain-agnostic UI primitives (`src/components/ui/`), shared components (`src/components/shared/`), and canonical `KpiCard`.
- Extracted domain logic into `src/features/dashboard/` and `src/features/reception/`.
- Moved App Router routes under `src/app/dashboard/*` with thin `page.tsx` orchestration and `_components/` sub-view grouping.

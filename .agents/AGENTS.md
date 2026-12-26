# HMS Engineering & Architecture Rules

1. **Layering Flow**:
   `Route (src/app/dashboard/<module>/page.tsx)` -> `Route UI (_components/)` or `Feature View` -> `Hook (src/features/<module>/hooks/)` -> `Service (src/features/<module>/services/)` -> `API (src/features/<module>/api/)` -> `Global Client (src/lib/api/)` -> `Types & Utils`.
   See `.agents/rules/folder-structure.md` for the canonical directory tree and `BRAIN.md` for living project state.
2. **Thin Pages**: `page.tsx` files perform orchestration/Suspense only — no raw API calls or heavy business logic.
3. **Strict Reuse Priority**:
   1) Global shared component/utility (`src/components/ui/`, `src/components/shared/`, `src/components/kpi-card.tsx`, `src/lib/`, `src/hooks/`)
   2) Existing reusable code in another feature module
   3) Extend an existing component with backwards-compatible optional props
   4) Create a new file only when nothing reusable exists.
4. **No Duplicate Primitives**: Never create `*V2`, `*New`, or duplicate `KpiCard` / `PageHeader` / `StatusBadge` components.
5. **Module Isolation**: Scope edits to the target module and verify reverse dependencies before changing shared files.
6. **Verification Gate**: After every change, update `docs/` and run `npx tsc --noEmit` and `npm run build` with zero errors.

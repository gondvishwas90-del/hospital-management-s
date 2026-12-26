# Bulk Edit & Bulk Delete Standards

When a module supports batch editing or deletion:
1. Provide a dedicated `/dashboard/<module>/bulk-edit/page.tsx` route.
2. Support multi-select row checkboxes in list tables with a sticky mass-action toolbar.
3. Confirm destructive bulk actions through `AppConfirmDeleteDialog`.
4. Track dirty changes per row in the inline editable grid before committing via the module's service/API layer.

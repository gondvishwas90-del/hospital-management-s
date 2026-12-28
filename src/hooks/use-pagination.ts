"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/contexts/preferences-context";

export function usePagination<T>(items: T[], overridePageSize?: number) {
  const { effectivePrefs } = usePreferences();
  const pageSize = overridePageSize ?? effectivePrefs.tables.rowsPerPage;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, pageSize, safePage]);

  return {
    page: safePage,
    setPage,
    totalPages,
    pageItems,
  };
}

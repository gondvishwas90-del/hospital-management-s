"use client";

import { useCallback, useState } from "react";

export function useDialog(initialOpen = false) {
  const [open, setOpen] = useState(initialOpen);
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((prev) => !prev), []);
  return { open, setOpen, show, close, toggle };
}

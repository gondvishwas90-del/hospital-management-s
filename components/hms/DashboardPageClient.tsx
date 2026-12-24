"use client";

import React from "react";
import { getNavLabel } from "@/lib/hms-i18n";
import { useHms } from "./HmsContext";
import { HmsShell } from "./HmsShell";
import { DashboardView } from "./DashboardView";

export function DashboardPageClient() {
  const { locale } = useHms();

  return (
    <HmsShell pageTitle={getNavLabel(locale, "dashboard")} activeNav="dashboard">
      <DashboardView />
    </HmsShell>
  );
}

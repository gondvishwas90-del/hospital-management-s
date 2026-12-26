"use client";

import React from "react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { useHms } from "@/contexts/hms-context";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";
import { getNavLabel } from "@/lib/constants/hms-constants";

export default function DashboardPage() {
  const { locale } = useHms();

  return (
    <HmsShell pageTitle={getNavLabel(locale, "dashboard")} activeNav="dashboard">
      <DashboardView />
    </HmsShell>
  );
}

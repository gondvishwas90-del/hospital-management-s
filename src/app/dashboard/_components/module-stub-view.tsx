"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { useHms } from "@/contexts/hms-context";
import { getNavLabel } from "@/lib/constants/hms-constants";
import type { NavItemId } from "@/types/hms.types";
import { HmsShell } from "./hms-shell";

export function ModuleStubView({
  navId,
  summary,
  plannedFeatures,
}: {
  navId: NavItemId;
  summary: string;
  plannedFeatures: string[];
}) {
  const { locale } = useHms();
  const title = getNavLabel(locale, navId);

  return (
    <HmsShell pageTitle={title} activeNav={navId}>
      <div className="mx-auto max-w-4xl space-y-5">
        <PageHeader
          title={title}
          subtitle={summary}
          actions={
            <Link
              href="/dashboard"
              className="fy-ghost inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
          }
        />

        <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)]">
          <span className="inline-flex rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]">
            HMS Module
          </span>
          <h2 className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Workflows Mapped for This Screen
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {plannedFeatures.map((feat) => (
              <li
                key={feat}
                className="rounded-[14px] bg-muted px-4 py-3 text-xs font-medium text-foreground"
              >
                {feat}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </HmsShell>
  );
}

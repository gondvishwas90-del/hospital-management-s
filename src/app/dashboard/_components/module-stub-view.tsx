"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                HMS Module
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">{title}</h2>
              <p className="mt-1 text-sm text-slate-600">{summary}</p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Workflows Mapped for This Screen
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {plannedFeatures.map((feat) => (
                <li
                  key={feat}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700"
                >
                  {feat}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </HmsShell>
  );
}

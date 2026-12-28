"use client";

import React from "react";
import {
  Accessibility,
  ArrowDown,
  ArrowUp,
  Download,
  Globe,
  LayoutDashboard,
  RotateCcw,
  Table2,
} from "lucide-react";
import { FormSection, SelectField } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { useHms } from "@/contexts/hms-context";
import { usePreferences } from "@/contexts/preferences-context";
import { DEFAULT_USER_PREFERENCES } from "@/lib/constants/preferences-defaults";
import { formatDateWithPreference, formatTimeWithPreference, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type {
  DashboardWidgetKey,
  DateFormatOption,
  ExportFormatOption,
  NumberFormatOption,
  RowsPerPageOption,
  SupportedLanguage,
  TableRowHeightOption,
  TimeFormatOption,
  WeekStartOption,
} from "@/types/preferences.types";

function CheckRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-xs transition hover:bg-muted">
      <div>
        <div className="font-semibold text-foreground">{label}</div>
        {description && (
          <div className="text-[11px] text-muted-foreground">{description}</div>
        )}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--fy-700)]"
      />
    </label>
  );
}

export function GeneralAccessibilitySection() {
  const { draftPrefs, updateSection } = usePreferences();
  const ax = draftPrefs.accessibility;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="9. Accessibility Settings (General — Whole HMS)"
        icon={<Accessibility className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CheckRow
            label="High Contrast Mode"
            description="Boost text, border, and surface separation"
            checked={ax.highContrast}
            onChange={(v) => updateSection("accessibility", { highContrast: v })}
          />
          <CheckRow
            label="Larger Text"
            description="Applies extra legibility scale boost across all modules"
            checked={ax.largerText}
            onChange={(v) => updateSection("accessibility", { largerText: v })}
          />
          <CheckRow
            label="Reduced Motion"
            description="Minimize Motion animations and transitions globally"
            checked={ax.reducedMotion}
            onChange={(v) => updateSection("accessibility", { reducedMotion: v })}
          />
          <CheckRow
            label="Enhanced Focus Indicators"
            description="High-visibility focus rings on buttons, inputs, and links"
            checked={ax.enhancedFocus}
            onChange={(v) => updateSection("accessibility", { enhancedFocus: v })}
          />
          <CheckRow
            label="Color-Blind Friendly Palette"
            description="Higher distinction warning and status tones"
            checked={ax.colorBlindFriendly}
            onChange={(v) =>
              updateSection("accessibility", { colorBlindFriendly: v })
            }
          />
          <CheckRow
            label="Keyboard Navigation"
            description="Enable Ctrl+K search and quick module shortcuts"
            checked={ax.keyboardNavigation}
            onChange={(v) =>
              updateSection("accessibility", { keyboardNavigation: v })
            }
          />
          <CheckRow
            label="Screen Reader Hints"
            description="Expose extended aria labels and status announcements"
            checked={ax.screenReaderHints}
            onChange={(v) =>
              updateSection("accessibility", { screenReaderHints: v })
            }
          />
        </div>
      </FormSection>
    </div>
  );
}

export function GeneralRegionalSection() {
  const { draftPrefs, updateSection } = usePreferences();
  const r = draftPrefs.regional;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
      <FormSection
        title="10. Regional Preferences Settings (General — Whole HMS)"
        icon={<Globe className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            label="Language"
            value={r.language}
            placeholder=""
            onChange={(val) =>
              updateSection("regional", { language: val as SupportedLanguage })
            }
            options={[
              { value: "en", label: "English" },
              { value: "hi", label: "हिन्दी (Hindi)" },
              { value: "mr", label: "मराठी (Marathi)" },
            ]}
          />

          <SelectField
            label="Date Format"
            value={r.dateFormat}
            placeholder=""
            onChange={(val) =>
              updateSection("regional", { dateFormat: val as DateFormatOption })
            }
            options={[
              { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
              { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
              { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
            ]}
          />

          <SelectField
            label="Time Format"
            value={r.timeFormat}
            placeholder=""
            onChange={(val) =>
              updateSection("regional", { timeFormat: val as TimeFormatOption })
            }
            options={[
              { value: "12h", label: "12-Hour Format" },
              { value: "24h", label: "24-Hour Format" },
            ]}
          />

          <SelectField
            label="Week Starts On"
            value={r.weekStartsOn}
            placeholder=""
            onChange={(val) =>
              updateSection("regional", { weekStartsOn: val as WeekStartOption })
            }
            options={[
              { value: "sunday", label: "Sunday" },
              { value: "monday", label: "Monday" },
              { value: "saturday", label: "Saturday" },
            ]}
          />

          <SelectField
            label="Number Format"
            value={r.numberFormat}
            placeholder=""
            onChange={(val) =>
              updateSection("regional", { numberFormat: val as NumberFormatOption })
            }
            options={[
              { value: "1,000.00", label: "1,000.00" },
              { value: "1.000,00", label: "1.000,00" },
              { value: "1 000,00", label: "1 000,00" },
            ]}
          />

          <SelectField
            label="Time Zone"
            value={r.autoTimezone ? "auto" : r.timezone}
            placeholder=""
            onChange={(val) =>
              val === "auto"
                ? updateSection("regional", {
                    autoTimezone: true,
                    timezone:
                      Intl.DateTimeFormat().resolvedOptions().timeZone ||
                      "Asia/Kolkata",
                  })
                : updateSection("regional", { autoTimezone: false, timezone: val })
            }
            options={[
              { value: "auto", label: "Automatically Detect Time Zone" },
              { value: "Asia/Kolkata", label: "Asia/Kolkata (IST +05:30)" },
              { value: "UTC", label: "UTC (+00:00)" },
              { value: "America/New_York", label: "America/New_York (EST)" },
              { value: "Europe/London", label: "Europe/London (GMT)" },
            ]}
          />
        </div>

        <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
          <span className="font-semibold text-foreground">Live Regional Sample: </span>
          <span className="text-muted-foreground">
            Date: <strong className="text-foreground">{formatDateWithPreference(TODAY_ISO, r.dateFormat)}</strong> &middot; Time:{" "}
            <strong className="text-foreground">{formatTimeWithPreference("14:30", r.timeFormat)}</strong> &middot; Currency:{" "}
            <strong className="text-foreground">{formatMoney(12450.5, "₹", r.numberFormat)}</strong>
          </span>
        </div>
      </FormSection>
    </div>
  );
}

export function DashboardCustomizationSection({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { draftPrefs, updateSection } = usePreferences();
  const d = draftPrefs.dashboard;

  const labels: Record<DashboardWidgetKey, string> = {
    stats: "KPI Statistics Strip",
    charts: "Collection Bars & IPD Occupancy Gauge",
    operations: "Doctor Queue, Low-Stock Alerts & Recent Activity",
  };

  const moveWidget = (idx: number, dir: -1 | 1) => {
    const next = [...d.widgetOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateSection("dashboard", { widgetOrder: next });
  };

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
      <FormSection
        title="11. Dashboard Customization"
        icon={<LayoutDashboard className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CheckRow
            label="Show Statistics Cards"
            checked={d.showStats}
            onChange={(v) => updateSection("dashboard", { showStats: v })}
          />
          <CheckRow
            label="Show Charts (Collections & IPD Gauge)"
            checked={d.showCharts}
            onChange={(v) => updateSection("dashboard", { showCharts: v })}
          />
          <CheckRow
            label="Show Doctor Queue Card"
            checked={d.showQueue}
            onChange={(v) => updateSection("dashboard", { showQueue: v })}
          />
          <CheckRow
            label="Show Low-Stock Alerts"
            checked={d.showLowStock}
            onChange={(v) => updateSection("dashboard", { showLowStock: v })}
          />
          <CheckRow
            label="Show Recent Activity Timeline"
            checked={d.showActivity}
            onChange={(v) => updateSection("dashboard", { showActivity: v })}
          />
          <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
            <SelectField
              label="Default Dashboard View"
              value={d.defaultView}
              placeholder=""
              onChange={(val) =>
                updateSection("dashboard", {
                  defaultView: val as "summary" | "today",
                })
              }
              options={[
                { value: "summary", label: "Summary Overview" },
                { value: "today", label: "Today Board" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-foreground">
              Rearrange Dashboard Sections
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                updateSection("dashboard", DEFAULT_USER_PREFERENCES.dashboard);
                onToast("Dashboard layout restored to default");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Dashboard Layout</span>
            </Button>
          </div>
          <div className="space-y-2">
            {d.widgetOrder.map((key, idx) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-2.5"
              >
                <span className="font-semibold text-foreground">
                  {idx + 1}. {labels[key]}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveWidget(idx, -1)}
                    className="rounded-lg border border-border bg-card p-1.5 text-foreground disabled:opacity-40"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === d.widgetOrder.length - 1}
                    onClick={() => moveWidget(idx, 1)}
                    className="rounded-lg border border-border bg-card p-1.5 text-foreground disabled:opacity-40"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </FormSection>
    </div>
  );
}

export function GeneralTableSettingsSection() {
  const { draftPrefs, updateSection } = usePreferences();
  const t = draftPrefs.tables;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
      <FormSection
        title="12. Table & Data Display Settings (General — Whole HMS)"
        icon={<Table2 className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SelectField
            label="Default Rows Per Page"
            value={String(t.rowsPerPage)}
            placeholder=""
            onChange={(val) =>
              updateSection("tables", {
                rowsPerPage: Number(val) as RowsPerPageOption,
              })
            }
            options={[
              { value: "10", label: "10 rows" },
              { value: "25", label: "25 rows" },
              { value: "50", label: "50 rows" },
              { value: "100", label: "100 rows" },
            ]}
          />

          <SelectField
            label="Table Row Height"
            value={t.rowHeight}
            placeholder=""
            onChange={(val) =>
              updateSection("tables", {
                rowHeight: val as TableRowHeightOption,
              })
            }
            options={[
              { value: "small", label: "Small (Dense)" },
              { value: "medium", label: "Medium" },
              { value: "large", label: "Large (Spacious)" },
            ]}
          />

          <SelectField
            label="Default Sort Order"
            value={t.defaultSortOrder}
            placeholder=""
            onChange={(val) =>
              updateSection("tables", {
                defaultSortOrder: val as "asc" | "desc",
              })
            }
            options={[
              { value: "desc", label: "Newest / Descending" },
              { value: "asc", label: "Oldest / Ascending" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <CheckRow
            label="Sticky Table Header"
            checked={t.stickyHeader}
            onChange={(v) => updateSection("tables", { stickyHeader: v })}
          />
          <CheckRow
            label="Enable Row Numbers (#)"
            checked={t.showRowNumbers}
            onChange={(v) => updateSection("tables", { showRowNumbers: v })}
          />
          <CheckRow
            label="Compact Table Columns"
            description="Show core columns on wide tables"
            checked={t.compactColumns}
            onChange={(v) => updateSection("tables", { compactColumns: v })}
          />
        </div>
      </FormSection>
    </div>
  );
}

export function DataExportSettingsSection({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { patients, bills, labOrders, pharmacyInventory } = useHms();
  const { draftPrefs, updateSection } = usePreferences();
  const exp = draftPrefs.exports;

  const downloadBackup = (format: ExportFormatOption) => {
    const filename = `hms-export-backup.${format === "excel" ? "csv" : format}`;
    const content =
      format === "csv" || format === "excel"
        ? [
            ["Type", "ID", "Name / Title", "Status / Meta"].join(","),
            ...patients.map((p) =>
              ["Patient", p.uhid, p.fullName, p.mobile].join(",")
            ),
            ...bills.map((b) =>
              ["Bill", b.billNumber, b.patientName, b.netPayable].join(",")
            ),
            ...labOrders.map((l) =>
              ["Lab", l.orderNumber, l.testName, l.status].join(",")
            ),
          ].join("\n")
        : JSON.stringify(
            {
              exportedAt: new Date().toISOString(),
              patientsCount: patients.length,
              billsCount: bills.length,
              labOrdersCount: labOrders.length,
              inventoryCount: pharmacyInventory.length,
              preferences: draftPrefs,
            },
            null,
            2
          );

    const blob = new Blob([content], {
      type:
        format === "pdf"
          ? "application/json;charset=utf-8;"
          : "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Downloaded ${filename}`);
  };

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
      <FormSection
        title="14. Data & Export Settings (General Default Format)"
        icon={<Download className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="General Default Export Format"
            value={exp.defaultFormat}
            placeholder=""
            onChange={(val) =>
              updateSection("exports", {
                defaultFormat: val as ExportFormatOption,
              })
            }
            options={[
              { value: "csv", label: "CSV (.csv)" },
              { value: "excel", label: "Excel Spreadsheet (.csv / .xlsx)" },
              { value: "pdf", label: "Print / PDF" },
            ]}
          />

          <div className="flex flex-wrap items-end gap-2">
            <Button
              size="sm"
              onClick={() => downloadBackup(exp.defaultFormat)}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Hospital Snapshot ({exp.defaultFormat.toUpperCase()})</span>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                const raw = JSON.stringify(draftPrefs, null, 2);
                const blob = new Blob([raw], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "hms-user-preferences-backup.json";
                a.click();
                URL.revokeObjectURL(url);
                onToast("Downloaded preferences JSON backup");
              }}
            >
              <span>Backup Preferences JSON</span>
            </Button>
          </div>
        </div>
      </FormSection>
    </div>
  );
}

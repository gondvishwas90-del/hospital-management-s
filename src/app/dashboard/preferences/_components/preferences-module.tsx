"use client";

import React, { useMemo, useState } from "react";
import {
  Accessibility,
  Bell,
  CheckCircle2,
  Download,
  Eye,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutPanelLeft,
  Palette,
  RotateCcw,
  Save,
  Search,
  Shield,
  Sliders,
  Table2,
  Type,
  Undo2,
  UserRound,
  X,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePreferences } from "@/contexts/preferences-context";
import {
  HelpSupportSection,
  NotificationSettingsSection,
  ProfileSettingsSection,
  SecuritySettingsSection,
} from "./sections/account-sections";
import {
  GeneralAppearanceSection,
  GeneralBackgroundSection,
  GeneralComponentStylingSection,
  GeneralLayoutSection,
  GeneralTypographySection,
} from "./sections/general-appearance-sections";
import {
  DashboardCustomizationSection,
  DataExportSettingsSection,
  GeneralAccessibilitySection,
  GeneralRegionalSection,
  GeneralTableSettingsSection,
} from "./sections/general-system-sections";

type PrefSectionId =
  | "profile"
  | "appearance"
  | "layout"
  | "typography"
  | "components"
  | "background"
  | "accessibility"
  | "regional"
  | "tables"
  | "notifications"
  | "dashboard"
  | "security"
  | "exports"
  | "support";

const SECTIONS: Array<{
  id: PrefSectionId;
  label: string;
  scope: "General" | "Personal" | "Screen" | "Support";
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "profile", label: "Profile Settings", scope: "Personal", keywords: "avatar photo name email phone username password logout", icon: UserRound },
  { id: "appearance", label: "Appearance", scope: "General", keywords: "theme light dark system auto schedule accent color hex density radius card button shadow", icon: Palette },
  { id: "layout", label: "Layout & Navigation", scope: "General", keywords: "sidebar left right collapsed expanded auto icon width compact wide full landing page", icon: LayoutPanelLeft },
  { id: "typography", label: "Typography", scope: "General", keywords: "font family inter roboto jakarta size weight scale 90 100 110 120", icon: Type },
  { id: "components", label: "Component Styling", scope: "General", keywords: "input dropdown table checkbox toggle modal tooltip divider", icon: Sliders },
  { id: "background", label: "Background", scope: "General", keywords: "background solid hex pattern image transparent sidebar", icon: ImageIcon },
  { id: "accessibility", label: "Accessibility", scope: "General", keywords: "high contrast larger text reduced motion focus color blind keyboard screen reader", icon: Accessibility },
  { id: "regional", label: "Regional Preferences", scope: "General", keywords: "language english hindi marathi date time 12 24 timezone week number format", icon: Globe },
  { id: "tables", label: "Table & Data Display", scope: "General", keywords: "rows per page 10 25 50 100 row height sticky header sort row numbers", icon: Table2 },
  { id: "notifications", label: "Notifications", scope: "General", keywords: "email in-app push sound task reminder system frequency", icon: Bell },
  { id: "dashboard", label: "Dashboard Layout", scope: "Screen", keywords: "widgets rearrange charts statistics grid list summary today", icon: LayoutDashboard },
  { id: "security", label: "Privacy & Security", scope: "Personal", keywords: "password timeout inactivity mask login history session logout", icon: Shield },
  { id: "exports", label: "Data & Export", scope: "General", keywords: "export download csv excel pdf backup", icon: Download },
  { id: "support", label: "Help & Support", scope: "Support", keywords: "contact report problem feature request version", icon: HelpCircle },
];

export function PreferencesModule({
  initialSection = "appearance",
}: {
  initialSection?: string;
}) {
  const validInitial = SECTIONS.some((s) => s.id === initialSection)
    ? (initialSection as PrefSectionId)
    : "appearance";

  const [activeSection, setActiveSection] = useState<PrefSectionId>(validInitial);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const {
    effectivePrefs,
    autoSave,
    setAutoSave,
    livePreview,
    setLivePreview,
    hasUnsavedChanges,
    canRestorePrevious,
    saveChanges,
    cancelChanges,
    restorePrevious,
    resetToDefaults,
  } = usePreferences();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.keywords.toLowerCase().includes(q) ||
        s.scope.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <HmsShell
      pageTitle="Profile & Settings"
      breadcrumbTrail="Account / General & Personal Preferences"
      activeNav="setup"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Profile & Global Settings"
          subtitle="All General preferences apply instantly across every HMS screen and persist per user account"
        />

        {/* 16. Common Controls Toolbar */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-card px-4 py-3 shadow-[var(--fy-shadow)] border border-border/60">
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                const q = e.target.value.trim().toLowerCase();
                if (q) {
                  const first = SECTIONS.find(
                    (s) =>
                      s.label.toLowerCase().includes(q) ||
                      s.keywords.toLowerCase().includes(q)
                  );
                  if (first) setActiveSection(first.id);
                }
              }}
              placeholder="Search any setting (e.g. font, radius, date)..."
              className="h-9 pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-semibold text-foreground">
              <input
                type="checkbox"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
                className="accent-[var(--fy-700)]"
              />
              <span>Save Automatically</span>
            </label>

            {!autoSave && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={livePreview}
                  onChange={(e) => setLivePreview(e.target.checked)}
                  className="accent-[var(--fy-700)]"
                />
                <Eye className="h-3.5 w-3.5" />
                <span>Live Preview</span>
              </label>
            )}

            {hasUnsavedChanges && !autoSave && (
              <>
                <Button
                  size="sm"
                  onClick={() => {
                    saveChanges();
                    showToast("All settings saved");
                  }}
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Changes</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    cancelChanges();
                    showToast("Unsaved changes discarded");
                  }}
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </Button>
              </>
            )}

            {canRestorePrevious && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  restorePrevious();
                  showToast("Restored previous saved preferences");
                }}
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Restore Previous</span>
              </Button>
            )}

            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                resetToDefaults();
                showToast("All settings reset to default");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset to Default</span>
            </Button>
          </div>
        </div>

        {/* Interactive Live Preview Banner */}
        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] flex flex-wrap items-center justify-between gap-4 border border-border/60">
          <div className="flex items-center gap-3 text-xs">
            <div className="fy-hero flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold">
              UI
            </div>
            <div>
              <div className="font-bold text-foreground">
                Live Workspace Preview ({effectivePrefs.appearance.themeMode} &middot;{" "}
                {effectivePrefs.appearance.density} &middot; {effectivePrefs.typography.fontFamily})
              </div>
              <div className="text-[11px] text-muted-foreground">
                Changes preview immediately across buttons, cards, typography, tables, and sidebars.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label="Sample Status" tone="green" />
            <Button size="sm">Primary Action</Button>
            <Button size="sm" variant="secondary">
              Secondary
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Category Selector */}
          <aside className="rounded-[20px] bg-card p-3 shadow-[var(--fy-shadow)] lg:col-span-3 lg:self-start">
            <nav className="space-y-1" aria-label="Settings sections">
              {filteredSections.map((sec) => {
                const Icon = sec.icon;
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? "fy-primary shadow-2xs"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{sec.label}</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        active
                          ? "bg-white/20 text-white"
                          : sec.scope === "General"
                          ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {sec.scope}
                    </span>
                  </button>
                );
              })}
              {filteredSections.length === 0 && (
                <p className="p-4 text-center text-xs text-muted-foreground">
                  No setting category matches &ldquo;{search}&rdquo;.
                </p>
              )}
            </nav>
          </aside>

          {/* Right Active Section Content */}
          <div className="lg:col-span-9">
            {activeSection === "profile" && <ProfileSettingsSection onToast={showToast} />}
            {activeSection === "appearance" && <GeneralAppearanceSection />}
            {activeSection === "layout" && <GeneralLayoutSection />}
            {activeSection === "typography" && <GeneralTypographySection />}
            {activeSection === "components" && <GeneralComponentStylingSection />}
            {activeSection === "background" && <GeneralBackgroundSection onToast={showToast} />}
            {activeSection === "accessibility" && <GeneralAccessibilitySection />}
            {activeSection === "regional" && <GeneralRegionalSection />}
            {activeSection === "tables" && <GeneralTableSettingsSection />}
            {activeSection === "notifications" && <NotificationSettingsSection onToast={showToast} />}
            {activeSection === "dashboard" && <DashboardCustomizationSection onToast={showToast} />}
            {activeSection === "security" && <SecuritySettingsSection onToast={showToast} />}
            {activeSection === "exports" && <DataExportSettingsSection onToast={showToast} />}
            {activeSection === "support" && <HelpSupportSection onToast={showToast} />}
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)] lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 text-[#cdeedb]" />
          <span>{toast}</span>
        </div>
      )}
    </HmsShell>
  );
}

"use client";

import React, { useEffect, useState } from "react";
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
  Settings,
  Shield,
  Sliders,
  Table2,
  Type,
  Undo2,
  UserRound,
  X,
} from "lucide-react";
import {
  ModuleWorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/shared/module-workspace-shell";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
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
  | "notifications"
  | "tables"
  | "dashboard"
  | "security"
  | "exports"
  | "support";

const PRIMARY_SETTINGS_NAV: WorkspaceNavItem<PrefSectionId>[] = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "layout", label: "Layout & Navigation", icon: LayoutPanelLeft },
  { id: "typography", label: "Typography", icon: Type },
  { id: "components", label: "Component Styling", icon: Sliders },
  { id: "background", label: "Background", icon: ImageIcon },
  { id: "accessibility", label: "Accessibility", icon: Accessibility },
  { id: "regional", label: "Regional Preferences", icon: Globe },
];

const MORE_SETTINGS_NAV: WorkspaceNavItem<PrefSectionId>[] = [
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "tables", label: "Table & Data Display", icon: Table2 },
  { id: "dashboard", label: "Dashboard Layout", icon: LayoutDashboard },
  { id: "security", label: "Privacy & Security", icon: Shield },
  { id: "exports", label: "Data & Export", icon: Download },
  { id: "support", label: "Help & Support", icon: HelpCircle },
];

const ALL_SETTINGS_ITEMS = [...PRIMARY_SETTINGS_NAV, ...MORE_SETTINGS_NAV];

const SECTION_META: Record<
  PrefSectionId,
  { title: string; scope: "General" | "Personal" | "Screen" | "Support" }
> = {
  profile: { title: "Profile Settings", scope: "Personal" },
  appearance: { title: "Appearance", scope: "General" },
  layout: { title: "Layout & Navigation", scope: "General" },
  typography: { title: "Typography", scope: "General" },
  components: { title: "Component Styling", scope: "General" },
  background: { title: "Background Customization", scope: "General" },
  accessibility: { title: "Accessibility", scope: "General" },
  regional: { title: "Regional Preferences", scope: "General" },
  notifications: { title: "Notifications", scope: "General" },
  tables: { title: "Table & Data Display", scope: "General" },
  dashboard: { title: "Dashboard Layout", scope: "Screen" },
  security: { title: "Privacy & Security", scope: "Personal" },
  exports: { title: "Data & Export", scope: "General" },
  support: { title: "Help & Support", scope: "Support" },
};

export function PreferencesModule({
  initialSection = "appearance",
}: {
  initialSection?: string;
}) {
  const validInitial = ALL_SETTINGS_ITEMS.some((s) => s.id === initialSection)
    ? (initialSection as PrefSectionId)
    : "appearance";

  const [activeSection, setActiveSection] = useState<PrefSectionId>(validInitial);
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
    recordLastRoute,
  } = usePreferences();

  useEffect(() => {
    recordLastRoute("/dashboard/preferences");
  }, [recordLastRoute]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const currentMeta = SECTION_META[activeSection];

  return (
    <ModuleWorkspaceShell
      moduleTitle="Settings"
      breadcrumbModule="Settings"
      screenTitle={currentMeta.title}
      breadcrumbScreen={`${currentMeta.scope} › ${currentMeta.title}`}
      brandIcon={<Settings className="h-5 w-5" />}
      navItems={PRIMARY_SETTINGS_NAV}
      moreItems={MORE_SETTINGS_NAV}
      defaultMoreOpen
      searchPlaceholder="Find a setting..."
      activeScreen={activeSection}
      onSelectScreen={setActiveSection}
      topActions={
        <>
          <label className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-2xs sm:inline-flex">
            <input
              type="checkbox"
              checked={autoSave}
              onChange={(e) => setAutoSave(e.target.checked)}
              className="accent-[var(--fy-700)]"
            />
            <span>Auto-save</span>
          </label>

          {!autoSave && hasUnsavedChanges && (
            <Button
              size="sm"
              onClick={() => {
                saveChanges();
                showToast("All settings saved");
              }}
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save</span>
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {/* Common Toolbar & Live Preview Strip (Full Width, No Inner Sidebar Card) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-card px-5 py-3.5 shadow-[var(--fy-shadow)]">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <StatusBadge
              label={`${currentMeta.scope} Setting`}
              tone={currentMeta.scope === "General" ? "green" : "blue"}
            />
            <span className="text-muted-foreground">
              Preview:{" "}
              <strong className="text-foreground">
                {effectivePrefs.appearance.themeMode}
              </strong>{" "}
              &middot; {effectivePrefs.appearance.density} &middot;{" "}
              {effectivePrefs.typography.fontFamily}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-semibold text-foreground sm:hidden">
              <input
                type="checkbox"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
                className="accent-[var(--fy-700)]"
              />
              <span>Auto-save</span>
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

        {/* Full-Width Active Settings Panel */}
        {activeSection === "profile" && (
          <ProfileSettingsSection onToast={showToast} />
        )}
        {activeSection === "appearance" && <GeneralAppearanceSection />}
        {activeSection === "layout" && <GeneralLayoutSection />}
        {activeSection === "typography" && <GeneralTypographySection />}
        {activeSection === "components" && <GeneralComponentStylingSection />}
        {activeSection === "background" && (
          <GeneralBackgroundSection onToast={showToast} />
        )}
        {activeSection === "accessibility" && <GeneralAccessibilitySection />}
        {activeSection === "regional" && <GeneralRegionalSection />}
        {activeSection === "notifications" && (
          <NotificationSettingsSection onToast={showToast} />
        )}
        {activeSection === "tables" && <GeneralTableSettingsSection />}
        {activeSection === "dashboard" && (
          <DashboardCustomizationSection onToast={showToast} />
        )}
        {activeSection === "security" && (
          <SecuritySettingsSection onToast={showToast} />
        )}
        {activeSection === "exports" && (
          <DataExportSettingsSection onToast={showToast} />
        )}
        {activeSection === "support" && (
          <HelpSupportSection onToast={showToast} />
        )}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#cdeedb]" />
          <span>{toast}</span>
        </div>
      )}
    </ModuleWorkspaceShell>
  );
}

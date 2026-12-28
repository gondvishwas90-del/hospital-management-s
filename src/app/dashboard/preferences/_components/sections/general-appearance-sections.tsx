"use client";

import React from "react";
import {
  Check,
  Image as ImageIcon,
  LayoutPanelLeft,
  Palette,
  Sliders,
  Trash2,
  Type,
} from "lucide-react";
import { FormSection, SelectField } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePreferences } from "@/contexts/preferences-context";
import {
  ACCENT_PRESETS,
  getContrastTextHex,
  LANDING_ROUTE_OPTIONS,
  SOLID_BACKGROUND_PRESETS,
} from "@/lib/constants/preferences-defaults";
import type {
  BackgroundPatternKind,
  ButtonAppearance,
  CardAppearance,
  ContentWidthMode,
  DashboardLayoutMode,
  DividerAppearance,
  FieldAppearance,
  FontFamilyChoice,
  FontSizeChoice,
  FontWeightChoice,
  InterfaceDensity,
  LandingPageMode,
  ModalAppearance,
  NavStyle,
  PreferenceThemeMode,
  RadiusPreset,
  ShadowLevel,
  SidebarBehavior,
  SidebarPosition,
  TableAppearance,
  TextScaleChoice,
  ToggleAppearance,
  TooltipAppearance,
  WorkspaceBackgroundMode,
  CheckboxAppearance,
} from "@/types/preferences.types";

function SegmentedChoice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (val: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-semibold text-[var(--fy-text)]">{label}</div>
      <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-muted p-1">
        {options.map((o) => {
          const active = o.id === value;
          return (
            <button
              key={String(o.id)}
              type="button"
              onClick={() => onChange(o.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "fy-primary shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function GeneralAppearanceSection() {
  const { draftPrefs, updateSection } = usePreferences();
  const a = draftPrefs.appearance;
  const contrastFg = getContrastTextHex(a.accentHex);

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="3. Appearance Settings (General — Whole HMS)"
        icon={<Palette className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SegmentedChoice<PreferenceThemeMode>
            label="Theme Mode"
            value={a.themeMode}
            onChange={(themeMode) => updateSection("appearance", { themeMode })}
            options={[
              { id: "light", label: "Light" },
              { id: "dark", label: "Dark" },
              { id: "system", label: "System Default" },
              { id: "schedule", label: "Auto Schedule" },
            ]}
          />

          {a.themeMode === "schedule" && (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Switch to Dark at</label>
                <Input
                  type="time"
                  value={a.scheduleDarkStart}
                  onChange={(e) =>
                    updateSection("appearance", { scheduleDarkStart: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Switch to Light at</label>
                <Input
                  type="time"
                  value={a.scheduleLightStart}
                  onChange={(e) =>
                    updateSection("appearance", { scheduleLightStart: e.target.value })
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* 8 Accent Presets + Custom HEX Picker */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--fy-text)]">
              Accent Color (Forest, Ocean, Teal, Ember, Violet, Rose, Slate, Indigo + Custom HEX)
            </span>
            <span className="text-[11px] text-muted-foreground">
              Contrast-safe text:{" "}
              <strong style={{ color: "var(--fy-text)" }}>
                {contrastFg === "#ffffff" ? "Light (#fff)" : "Dark (#002429)"}
              </strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_PRESETS.map((preset) => {
              const active = a.accentHex.toLowerCase() === preset.id.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => updateSection("appearance", { accentHex: preset.id })}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-foreground bg-muted text-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded-full text-white"
                    style={{ background: preset.id }}
                  >
                    {active && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span>{preset.label}</span>
                </button>
              );
            })}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground">
              <input
                type="color"
                value={a.accentHex}
                onChange={(e) =>
                  updateSection("appearance", { accentHex: e.target.value })
                }
                aria-label="Custom accent HEX color"
                className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
              <span>Custom {a.accentHex}</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SegmentedChoice<InterfaceDensity>
            label="Interface Density"
            value={a.density}
            onChange={(density) => updateSection("appearance", { density })}
            options={[
              { id: "comfortable", label: "Comfortable" },
              { id: "standard", label: "Standard" },
              { id: "compact", label: "Compact" },
            ]}
          />

          <SegmentedChoice<RadiusPreset>
            label="Border Radius"
            value={a.borderRadius}
            onChange={(borderRadius) => updateSection("appearance", { borderRadius })}
            options={[
              { id: "sharp", label: "Sharp" },
              { id: "small", label: "Small" },
              { id: "medium", label: "Medium" },
              { id: "rounded", label: "Rounded" },
            ]}
          />

          <SegmentedChoice<CardAppearance>
            label="Card Appearance"
            value={a.cardAppearance}
            onChange={(cardAppearance) =>
              updateSection("appearance", { cardAppearance })
            }
            options={[
              { id: "flat", label: "Flat Cards" },
              { id: "bordered", label: "Bordered Cards" },
              { id: "elevated", label: "Elevated Cards" },
            ]}
          />

          <SegmentedChoice<ButtonAppearance>
            label="Button Appearance"
            value={a.buttonAppearance}
            onChange={(buttonAppearance) =>
              updateSection("appearance", { buttonAppearance })
            }
            options={[
              { id: "solid", label: "Solid" },
              { id: "outline", label: "Outline" },
              { id: "soft", label: "Soft" },
            ]}
          />

          <SegmentedChoice<ShadowLevel>
            label="Shadow Settings"
            value={a.shadowLevel}
            onChange={(shadowLevel) => updateSection("appearance", { shadowLevel })}
            options={[
              { id: "none", label: "No Shadow" },
              { id: "subtle", label: "Subtle" },
              { id: "medium", label: "Medium" },
            ]}
          />
        </div>
      </FormSection>
    </div>
  );
}

export function GeneralLayoutSection() {
  const { draftPrefs, updateSection } = usePreferences();
  const l = draftPrefs.layout;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="4. Layout & Navigation Settings (General — Whole HMS)"
        icon={<LayoutPanelLeft className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SegmentedChoice<SidebarPosition>
            label="Sidebar Position"
            value={l.sidebarPosition}
            onChange={(sidebarPosition) =>
              updateSection("layout", { sidebarPosition })
            }
            options={[
              { id: "left", label: "Left Side" },
              { id: "right", label: "Right Side" },
            ]}
          />

          <SegmentedChoice<SidebarBehavior>
            label="Sidebar Behaviour"
            value={l.sidebarBehavior}
            onChange={(sidebarBehavior) =>
              updateSection("layout", { sidebarBehavior })
            }
            options={[
              { id: "expanded", label: "Expanded" },
              { id: "collapsed", label: "Collapsed" },
              { id: "auto", label: "Auto" },
            ]}
          />

          <SegmentedChoice<NavStyle>
            label="Navigation Style"
            value={l.navStyle}
            onChange={(navStyle) => updateSection("layout", { navStyle })}
            options={[
              { id: "default", label: "Default" },
              { id: "icon-only", label: "Icon Only" },
              { id: "icon-text", label: "Icon + Text" },
            ]}
          />

          <SegmentedChoice<ContentWidthMode>
            label="Content Width"
            value={l.contentWidth}
            onChange={(contentWidth) => updateSection("layout", { contentWidth })}
            options={[
              { id: "compact", label: "Compact" },
              { id: "standard", label: "Standard" },
              { id: "wide", label: "Wide" },
              { id: "full", label: "Full Width" },
            ]}
          />

          <SegmentedChoice<DashboardLayoutMode>
            label="Dashboard Layout"
            value={l.dashboardLayout}
            onChange={(dashboardLayout) =>
              updateSection("layout", { dashboardLayout })
            }
            options={[
              { id: "grid", label: "Grid View" },
              { id: "list", label: "List View" },
            ]}
          />

          <SegmentedChoice<LandingPageMode>
            label="Default Landing Page"
            value={l.defaultLandingPage}
            onChange={(defaultLandingPage) =>
              updateSection("layout", { defaultLandingPage })
            }
            options={[
              { id: "dashboard", label: "Dashboard" },
              { id: "last-opened", label: "Last Opened" },
              { id: "custom", label: "Custom Page" },
            ]}
          />
        </div>

        {l.defaultLandingPage === "custom" && (
          <div className="max-w-sm">
            <SelectField
              label="Choose Custom Landing Page"
              value={l.customLandingRoute}
              placeholder=""
              onChange={(customLandingRoute) =>
                updateSection("layout", { customLandingRoute })
              }
              options={[...LANDING_ROUTE_OPTIONS]}
            />
          </div>
        )}
      </FormSection>
    </div>
  );
}

export function GeneralTypographySection() {
  const { draftPrefs, updateSection } = usePreferences();
  const t = draftPrefs.typography;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="5. Typography Settings (General — Whole HMS)"
        icon={<Type className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SegmentedChoice<FontFamilyChoice>
            label="Font Family"
            value={t.fontFamily}
            onChange={(fontFamily) => updateSection("typography", { fontFamily })}
            options={[
              { id: "jakarta", label: "Plus Jakarta (Default)" },
              { id: "inter", label: "Inter" },
              { id: "roboto", label: "Roboto" },
              { id: "system", label: "System Default" },
            ]}
          />

          <SegmentedChoice<FontSizeChoice>
            label="Font Size"
            value={t.fontSize}
            onChange={(fontSize) => updateSection("typography", { fontSize })}
            options={[
              { id: "small", label: "Small" },
              { id: "medium", label: "Medium" },
              { id: "large", label: "Large" },
            ]}
          />

          <SegmentedChoice<FontWeightChoice>
            label="Font Weight"
            value={t.fontWeight}
            onChange={(fontWeight) => updateSection("typography", { fontWeight })}
            options={[
              { id: "regular", label: "Regular" },
              { id: "medium", label: "Medium" },
              { id: "bold", label: "Bold" },
            ]}
          />

          <SegmentedChoice<TextScaleChoice>
            label="Text Scaling"
            value={t.textScale}
            onChange={(textScale) => updateSection("typography", { textScale })}
            options={[
              { id: 90, label: "90%" },
              { id: 100, label: "100%" },
              { id: 110, label: "110%" },
              { id: 120, label: "120%" },
            ]}
          />
        </div>
      </FormSection>
    </div>
  );
}

export function GeneralComponentStylingSection() {
  const { draftPrefs, updateSection } = usePreferences();
  const c = draftPrefs.components;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="6. Component Styling Settings (General — Whole HMS)"
        icon={<Sliders className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SegmentedChoice<FieldAppearance>
            label="Input Field Style"
            value={c.inputStyle}
            onChange={(inputStyle) => updateSection("components", { inputStyle })}
            options={[
              { id: "default", label: "Default" },
              { id: "outlined", label: "Outlined" },
              { id: "filled", label: "Filled" },
            ]}
          />

          <SegmentedChoice<FieldAppearance>
            label="Dropdown Style"
            value={c.dropdownStyle}
            onChange={(dropdownStyle) =>
              updateSection("components", { dropdownStyle })
            }
            options={[
              { id: "default", label: "Default" },
              { id: "outlined", label: "Outlined" },
              { id: "filled", label: "Filled" },
            ]}
          />

          <SegmentedChoice<TableAppearance>
            label="Table Style"
            value={c.tableStyle}
            onChange={(tableStyle) => updateSection("components", { tableStyle })}
            options={[
              { id: "default", label: "Default" },
              { id: "bordered", label: "Bordered" },
              { id: "minimal", label: "Minimal" },
            ]}
          />

          <SegmentedChoice<CheckboxAppearance>
            label="Checkbox Style"
            value={c.checkboxStyle}
            onChange={(checkboxStyle) =>
              updateSection("components", { checkboxStyle })
            }
            options={[
              { id: "square", label: "Square" },
              { id: "rounded", label: "Rounded" },
            ]}
          />

          <SegmentedChoice<ToggleAppearance>
            label="Toggle Style"
            value={c.toggleStyle}
            onChange={(toggleStyle) => updateSection("components", { toggleStyle })}
            options={[
              { id: "default", label: "Default" },
              { id: "compact", label: "Compact" },
            ]}
          />

          <SegmentedChoice<ModalAppearance>
            label="Modal Style"
            value={c.modalStyle}
            onChange={(modalStyle) => updateSection("components", { modalStyle })}
            options={[
              { id: "standard", label: "Standard" },
              { id: "rounded", label: "Rounded" },
            ]}
          />

          <SegmentedChoice<TooltipAppearance>
            label="Tooltip Style"
            value={c.tooltipStyle}
            onChange={(tooltipStyle) =>
              updateSection("components", { tooltipStyle })
            }
            options={[
              { id: "light", label: "Light" },
              { id: "dark", label: "Dark" },
            ]}
          />

          <SegmentedChoice<DividerAppearance>
            label="Divider Style"
            value={c.dividerStyle}
            onChange={(dividerStyle) =>
              updateSection("components", { dividerStyle })
            }
            options={[
              { id: "none", label: "None" },
              { id: "subtle", label: "Subtle" },
              { id: "visible", label: "Visible" },
            ]}
          />
        </div>
      </FormSection>
    </div>
  );
}

export function GeneralBackgroundSection({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { draftPrefs, updateSection } = usePreferences();
  const bg = draftPrefs.background;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_800_000) {
      onToast("Choose a background image under 1.8 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSection("background", {
          mode: "image",
          imageDataUrl: reader.result,
        });
        onToast("Workspace background image updated");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
      <FormSection
        title="7. Background Customization Settings (General — Whole HMS)"
        icon={<ImageIcon className="h-4 w-4" />}
      >
        <SegmentedChoice<WorkspaceBackgroundMode>
          label="Background Mode"
          value={bg.mode}
          onChange={(mode) => updateSection("background", { mode })}
          options={[
            { id: "default", label: "Default" },
            { id: "solid", label: "Solid Color" },
            { id: "custom", label: "Custom HEX" },
            { id: "pattern", label: "Pattern" },
            { id: "image", label: "Custom Image" },
          ]}
        />

        {bg.mode === "solid" && (
          <div className="flex flex-wrap gap-2">
            {SOLID_BACKGROUND_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => updateSection("background", { solidColor: p.id })}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold ${
                  bg.solidColor === p.id ? "border-foreground" : "border-border"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-border"
                  style={{ background: p.id }}
                />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {bg.mode === "custom" && (
          <label className="inline-flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-2.5 font-semibold">
            <input
              type="color"
              value={bg.customHex}
              onChange={(e) =>
                updateSection("background", { customHex: e.target.value })
              }
              className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
            />
            <span>Custom Workspace Background ({bg.customHex})</span>
          </label>
        )}

        {bg.mode === "pattern" && (
          <SegmentedChoice<BackgroundPatternKind>
            label="Background Pattern"
            value={bg.pattern}
            onChange={(pattern) => updateSection("background", { pattern })}
            options={[
              { id: "dots", label: "Subtle Dots" },
              { id: "grid", label: "Grid Lines" },
              { id: "diagonal", label: "Diagonal Stripe" },
            ]}
          />
        )}

        {bg.mode === "image" && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="fy-ghost inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 font-semibold">
              <ImageIcon className="h-4 w-4" />
              <span>Upload Background Image</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
            {bg.imageDataUrl && (
              <Button
                size="sm"
                variant="danger"
                onClick={() =>
                  updateSection("background", { mode: "default", imageDataUrl: "" })
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Image</span>
              </Button>
            )}
          </div>
        )}

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-4 py-3">
          <div>
            <div className="font-semibold text-foreground">
              Transparent Sidebar
            </div>
            <div className="text-[11px] text-muted-foreground">
              Apply frosted glass translucency to the navigation sidebar across shells
            </div>
          </div>
          <input
            type="checkbox"
            checked={bg.transparentSidebar}
            onChange={(e) =>
              updateSection("background", { transparentSidebar: e.target.checked })
            }
            className="h-4 w-4 accent-[var(--fy-700)]"
          />
        </label>
      </FormSection>
    </div>
  );
}

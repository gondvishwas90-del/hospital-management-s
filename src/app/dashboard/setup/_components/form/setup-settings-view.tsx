"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Check, CheckCircle2, Hash, Palette } from "lucide-react";
import { FormSection } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HMS_ACCENTS } from "@/contexts/hms-context";
import { usePreferences } from "@/contexts/preferences-context";
import { useSetup } from "@/features/setup/hooks/use-setup";

export function SetupSettingsView({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { config, updateConfig, locale, setLocale, theme, setTheme, accent, setAccent } =
    useSetup();
  const { updateSection } = usePreferences();
  const [sub, setSub] = useState<"profile" | "numbering" | "appearance">(
    "profile"
  );
  const inputCls = "border-border bg-muted text-foreground";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Hospital Settings</h1>
        <p className="text-xs text-muted-foreground">
          Hospital branding, document prefixes, OPD slot window, currency, theme &amp; language.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: "profile" as const, label: "Hospital profile", icon: Building2 },
          { id: "numbering" as const, label: "Numbering & schedule", icon: Hash },
          { id: "appearance" as const, label: "Appearance & language", icon: Palette },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = sub === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSub(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold transition ${
                active
                  ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                  : "bg-card text-muted-foreground shadow-2xs"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {sub === "profile" && (
        <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-5 text-xs">
          <FormSection
            title="Hospital identity & administrator"
            icon={<Building2 className="h-4 w-4" />}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Short Brand Name (Sidebar / Receipts)
                </label>
                <Input
                  className={inputCls}
                  value={config.hospitalName}
                  onChange={(e) => updateConfig({ hospitalName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Full Hospital Name
                </label>
                <Input
                  className={inputCls}
                  value={config.hospitalFullName}
                  onChange={(e) =>
                    updateConfig({ hospitalFullName: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Admin Display Name
                </label>
                <Input
                  className={inputCls}
                  value={config.adminName}
                  onChange={(e) => updateConfig({ adminName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Admin Email
                </label>
                <Input
                  className={inputCls}
                  value={config.adminEmail}
                  onChange={(e) => updateConfig({ adminEmail: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Admin Role Badge
                </label>
                <Input
                  className={inputCls}
                  value={config.adminRole}
                  onChange={(e) => updateConfig({ adminRole: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => onToast("Hospital profile saved live")}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Save profile</span>
              </Button>
            </div>
          </FormSection>
        </div>
      )}

      {sub === "numbering" && (
        <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-5 text-xs">
          <FormSection
            title="Document prefixes, OPD slot window & currency"
            icon={<Hash className="h-4 w-4" />}
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {(
                [
                  { key: "uhidPrefix", label: "UHID Prefix" },
                  { key: "tokenPrefix", label: "Token Prefix" },
                  { key: "visitPrefix", label: "OPD Visit Prefix" },
                  { key: "ipdPrefix", label: "IPD Prefix" },
                  { key: "labPrefix", label: "Lab Order Prefix" },
                  { key: "billPrefix", label: "Bill Prefix" },
                  { key: "receiptPrefix", label: "Receipt Prefix" },
                  { key: "currencySymbol", label: "Currency Symbol" },
                ] as const
              ).map((f) => (
                <div key={f.key}>
                  <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                    {f.label}
                  </label>
                  <Input
                    className={inputCls}
                    value={config[f.key]}
                    onChange={(e) => updateConfig({ [f.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  OPD Start Hour (0–23)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={23}
                  className={inputCls}
                  value={config.opdStartHour}
                  onChange={(e) =>
                    updateConfig({ opdStartHour: Number(e.target.value) || 9 })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  OPD End Hour (1–24)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={24}
                  className={inputCls}
                  value={config.opdEndHour}
                  onChange={(e) =>
                    updateConfig({ opdEndHour: Number(e.target.value) || 20 })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Slot Interval (minutes)
                </label>
                <Input
                  type="number"
                  min={5}
                  max={60}
                  className={inputCls}
                  value={config.opdSlotMinutes}
                  onChange={(e) =>
                    updateConfig({
                      opdSlotMinutes: Number(e.target.value) || 15,
                    })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => onToast("Numbering & schedule rules updated live")}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Apply configuration</span>
              </Button>
            </div>
          </FormSection>
        </div>
      )}

      {sub === "appearance" && (
        <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
          <FormSection
            title="Fernly Theme & Accent Color"
            icon={<Palette className="h-4 w-4" />}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--fy-soft)] p-4">
              <div>
                <div className="font-bold text-foreground">
                  Need Full Appearance, Layout, Typography, Accessibility, Table, or Component Settings?
                </div>
                <div className="text-muted-foreground">
                  Customize all global General &amp; Personal preferences live across the entire HMS.
                </div>
              </div>
              <Link href="/dashboard/preferences?section=appearance">
                <Button size="sm">Open Profile &amp; Preferences</Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="mb-1.5 font-semibold text-foreground">
                  Surface Mode
                </div>
                <div className="inline-flex rounded-full bg-muted p-1 font-semibold">
                  {(["light", "dark"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setTheme(m);
                        updateConfig({ defaultTheme: m });
                        updateSection("appearance", { themeMode: m });
                      }}
                      className={`rounded-full px-4 py-1.5 capitalize transition ${
                        theme === m
                          ? "fy-primary text-[#f2f8f4]"
                          : "text-muted-foreground"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-semibold text-foreground">
                  Accent Mix (`--fy-a`)
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {HMS_ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setAccent(a.id);
                        updateConfig({ defaultAccent: a.id });
                        updateSection("appearance", { accentHex: a.id });
                      }}
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-white transition ${
                        accent === a.id
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                          : "opacity-80"
                      }`}
                      style={{ background: a.id }}
                      title={a.label}
                    >
                      {accent === a.id && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-semibold text-foreground">
                  Interface Language
                </div>
                <div className="inline-flex rounded-full bg-muted p-1 font-semibold">
                  {(
                    [
                      { id: "en", label: "English" },
                      { id: "hi", label: "हिन्दी" },
                      { id: "mr", label: "मराठी" },
                    ] as const
                  ).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        setLocale(l.id);
                        updateConfig({ defaultLocale: l.id });
                        updateSection("regional", { language: l.id });
                      }}
                      className={`rounded-full px-4 py-1.5 transition ${
                        locale === l.id
                          ? "fy-primary text-[#f2f8f4]"
                          : "text-muted-foreground"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </FormSection>
        </div>
      )}
    </div>
  );
}

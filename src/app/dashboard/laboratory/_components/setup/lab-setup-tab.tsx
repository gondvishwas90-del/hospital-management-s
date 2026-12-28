"use client";

import React, { useState } from "react";
import {
  ChevronRight,
  FileText,
  FlaskConical,
  Layers,
  Package,
  Plus,
  Settings,
} from "lucide-react";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import {
  LAB_PACKAGES,
  LAB_SETUP_TILES,
} from "@/features/laboratory/services/laboratory.service";
import type { LabSetupTile } from "@/features/laboratory/types/laboratory.types";
import { formatMoney } from "@/lib/utils";

const TILE_ICONS: Record<
  LabSetupTile["id"],
  React.ComponentType<{ className?: string }>
> = {
  tests: FlaskConical,
  packages: Package,
  settings: Settings,
  "report-design": FileText,
  "histo-templates": Layers,
};

export function LabSetupTab({ onToast }: { onToast: (msg: string) => void }) {
  const { config, labCatalog, labSettings, setLabSettings, addLabCatalogTest } =
    useLaboratory();
  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [openModal, setOpenModal] = useState<LabSetupTile["id"] | null>(null);
  const [newTestName, setNewTestName] = useState("");
  const [newTestCat, setNewTestCat] = useState("Biochemistry");
  const newTestSample = "Blood / Serum";
  const [newTestPrice, setNewTestPrice] = useState("450");

  const [routineTat, setRoutineTat] = useState(
    String(labSettings.defaultTatRoutineHours)
  );
  const [statTat, setStatTat] = useState(
    String(labSettings.defaultTatStatMinutes)
  );
  const [signatory, setSignatory] = useState(labSettings.signatoryName);
  const [includeQr, setIncludeQr] = useState(labSettings.includeQrOnReport);

  const sections: Array<LabSetupTile["section"]> = [
    "Tests and prices",
    "Settings",
    "Histopathology",
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Setup</h1>
        <p className="text-xs text-muted-foreground">
          Tests, prices, masters and lab settings. Optional features are switched on in Laboratory settings.
        </p>
      </div>

      <div className="space-y-5">
        {sections.map((section) => {
          const tiles = LAB_SETUP_TILES.filter((t) => t.section === section);
          return (
            <div key={section} className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#2f55c9]">
                {section}
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {tiles.map((tile) => {
                  const Icon = TILE_ICONS[tile.id];
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setOpenModal(tile.id)}
                      className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0e9fc] text-[#7a4bc9]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-foreground">
                            {tile.title}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {tile.description}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <AppFormModal
        open={openModal === "tests"}
        onClose={() => setOpenModal(null)}
        title="Lab tests & panels"
        subtitle="Master test catalog synced across Doctor orders & New lab bill"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 p-5 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTestName.trim()) return;
              addLabCatalogTest({
                name: newTestName.trim(),
                category: newTestCat,
                sampleType: newTestSample,
                price: Number(newTestPrice) || 400,
              });
              setNewTestName("");
              onToast("Added investigation to lab catalog");
            }}
            className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/40 p-3 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <Input
                value={newTestName}
                onChange={(e) => setNewTestName(e.target.value)}
                placeholder="New test name..."
                required
              />
            </div>
            <div className="sm:col-span-3">
              <Input
                value={newTestCat}
                onChange={(e) => setNewTestCat(e.target.value)}
                placeholder="Category"
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                type="number"
                value={newTestPrice}
                onChange={(e) => setNewTestPrice(e.target.value)}
                placeholder="Rate"
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full gap-1">
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </div>
          </form>

          <div className="max-h-72 space-y-2 overflow-y-auto">
            {labCatalog.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-border px-3 py-2"
              >
                <div>
                  <div className="font-semibold text-foreground">{t.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {t.category} &middot; {t.sampleType}
                  </div>
                </div>
                <span className="font-bold text-foreground">
                  {money(t.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </AppFormModal>

      <AppFormModal
        open={openModal === "packages"}
        onClose={() => setOpenModal(null)}
        title="Health packages"
        subtitle="Bundled lab profiles offered at package rates"
      >
        <div className="space-y-3 p-5 text-xs">
          {LAB_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="flex items-center justify-between rounded-xl border border-border p-3"
            >
              <div>
                <div className="font-bold text-foreground">{pkg.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {pkg.testIds.length} tests bundled &middot; Single total{" "}
                  {money(pkg.singleTotal)}
                </div>
              </div>
              <span className="text-sm font-bold text-[#2f55c9]">
                {money(pkg.price)}
              </span>
            </div>
          ))}
        </div>
      </AppFormModal>

      <AppFormModal
        open={openModal === "settings" || openModal === "report-design"}
        onClose={() => setOpenModal(null)}
        title={
          openModal === "settings"
            ? "Laboratory settings"
            : "Report design & signatures"
        }
        subtitle="Configure turnaround targets, verification & letterhead signature"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setLabSettings({
              ...labSettings,
              defaultTatRoutineHours: Number(routineTat) || 3,
              defaultTatStatMinutes: Number(statTat) || 45,
              signatoryName: signatory,
              includeQrOnReport: includeQr,
            });
            setOpenModal(null);
            onToast("Laboratory settings saved");
          }}
          className="space-y-4 p-5 text-xs"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Routine TAT target (hours)
              </label>
              <Input
                type="number"
                value={routineTat}
                onChange={(e) => setRoutineTat(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                STAT TAT target (mins)
              </label>
              <Input
                type="number"
                value={statTat}
                onChange={(e) => setStatTat(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-muted-foreground">
              Pathologist signatory
            </label>
            <Input
              value={signatory}
              onChange={(e) => setSignatory(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 font-medium text-foreground">
            <input
              type="checkbox"
              checked={includeQr}
              onChange={(e) => setIncludeQr(e.target.checked)}
              className="accent-[#2f55c9]"
            />
            <span>Print verification QR code on PDF / printed lab reports</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpenModal(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save settings</Button>
          </div>
        </form>
      </AppFormModal>

      <AppFormModal
        open={openModal === "histo-templates"}
        onClose={() => setOpenModal(null)}
        title="Histopathology templates"
        subtitle="Standard gross, microscopy, and diagnosis templates"
      >
        <div className="space-y-2.5 p-5 text-xs">
          {[
            "Appendix — Acute Appendicitis",
            "Gallbladder — Chronic Cholecystitis",
            "Skin Biopsy — Benign Epidermal Cyst",
            "Endometrial Curettings — Proliferative Phase",
          ].map((tpl) => (
            <div
              key={tpl}
              className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5"
            >
              <span className="font-semibold text-foreground">{tpl}</span>
              <span className="text-[11px] text-muted-foreground">Ready</span>
            </div>
          ))}
        </div>
      </AppFormModal>
    </div>
  );
}

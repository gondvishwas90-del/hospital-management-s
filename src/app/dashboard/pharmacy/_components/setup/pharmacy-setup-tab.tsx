"use client";

import React, { useState } from "react";
import {
  Building2,
  ChevronRight,
  FolderKanban,
  Layers,
  Pill,
  SlidersHorizontal,
  Tag,
} from "lucide-react";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import {
  PHARMACY_SETUP_TILES,
  PHARMACY_STORES_LIST,
} from "@/features/pharmacy/services/pharmacy.service";
import type {
  PharmacyPurchaseSubTab,
  PharmacyScreenId,
  PharmacySetupTile,
  PharmacyStockSubTab,
} from "@/features/pharmacy/types/pharmacy.types";

const TILE_ICONS: Record<
  PharmacySetupTile["id"],
  React.ComponentType<{ className?: string }>
> = {
  products: Pill,
  categories: Tag,
  groups: FolderKanban,
  stores: Building2,
  suppliers: Layers,
  counter: SlidersHorizontal,
};

export function PharmacySetupTab({
  onJump,
  onToast,
}: {
  onJump: (
    screen: PharmacyScreenId,
    opts?: { purchaseTab?: PharmacyPurchaseSubTab; stockTab?: PharmacyStockSubTab }
  ) => void;
  onToast: (msg: string) => void;
}) {
  const { counterSettings, setCounterSettings, pharmacyInventory } = usePharmacy();
  const [activeTileModal, setActiveTileModal] = useState<
    PharmacySetupTile["id"] | null
  >(null);

  const [maxDisc, setMaxDisc] = useState(
    String(counterSettings.maxDiscountPercent)
  );
  const [nearDays, setNearDays] = useState(String(counterSettings.nearExpiryDays));
  const [paperSize, setPaperSize] = useState(counterSettings.paperSize);
  const [autoRound, setAutoRound] = useState(counterSettings.autoRoundOff);

  const sections: Array<PharmacySetupTile["section"]> = [
    "Catalogue",
    "Places and Partners",
    "Counter",
  ];

  const handleTileClick = (tile: PharmacySetupTile) => {
    if (tile.id === "suppliers") {
      onJump("purchase", { purchaseTab: "suppliers" });
      return;
    }
    if (tile.id === "stores") {
      onJump("stock", { stockTab: "stock-list" });
      return;
    }
    setActiveTileModal(tile.id);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Setup</h1>
        <p className="text-xs text-muted-foreground">
          Products, stores, suppliers and the counter settings. Click a tile to open it.
        </p>
      </div>

      <div className="space-y-5">
        {sections.map((section) => {
          const tiles = PHARMACY_SETUP_TILES.filter((t) => t.section === section);
          return (
            <div key={section} className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--fy-text)]">
                {section}
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {tiles.map((tile) => {
                  const Icon = TILE_ICONS[tile.id];
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTileClick(tile)}
                      className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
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
        open={activeTileModal === "counter"}
        onClose={() => setActiveTileModal(null)}
        title="Counter settings"
        subtitle="Discounts, near-expiry threshold, paper size & round off"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCounterSettings({
              ...counterSettings,
              maxDiscountPercent: Math.max(0, Number(maxDisc) || 0),
              nearExpiryDays: Math.max(15, Number(nearDays) || 90),
              paperSize,
              autoRoundOff: autoRound,
            });
            setActiveTileModal(null);
            onToast("Counter settings updated");
          }}
          className="space-y-4 p-5 text-xs"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Max discount (%)
              </label>
              <Input
                type="number"
                value={maxDisc}
                onChange={(e) => setMaxDisc(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Near-expiry days
              </label>
              <Input
                type="number"
                value={nearDays}
                onChange={(e) => setNearDays(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-muted-foreground">
              Default bill paper size
            </label>
            <select
              value={paperSize}
              onChange={(e) =>
                setPaperSize(e.target.value as "A5" | "Thermal 80mm" | "A4")
              }
              className="h-9 w-full rounded-xl border border-border bg-card px-3"
            >
              <option value="A5">A5</option>
              <option value="Thermal 80mm">Thermal 80mm</option>
              <option value="A4">A4</option>
            </select>
          </div>
          <label className="flex items-center gap-2 font-medium text-foreground">
            <input
              type="checkbox"
              checked={autoRound}
              onChange={(e) => setAutoRound(e.target.checked)}
              className="accent-[#2f55c9]"
            />
            <span>Auto round-off NET bill amount</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setActiveTileModal(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save settings</Button>
          </div>
        </form>
      </AppFormModal>

      <AppFormModal
        open={
          activeTileModal === "products" ||
          activeTileModal === "categories" ||
          activeTileModal === "groups"
        }
        onClose={() => setActiveTileModal(null)}
        title={
          activeTileModal === "products"
            ? "Product master"
            : activeTileModal === "categories"
            ? "Product categories"
            : "Product groups"
        }
        subtitle="Seeded catalogue synced with Doctor & Stock inventory"
      >
        <div className="space-y-4 p-5 text-xs">
          {activeTileModal === "products" ? (
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {pharmacyInventory.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-border px-3 py-2"
                >
                  <div>
                    <div className="font-semibold text-foreground">{m.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {m.generic} &middot; HSN {m.hsn} &middot; GST {m.gstPercent}%
                    </div>
                  </div>
                  <div className="text-right font-semibold">
                    {m.stock} {m.form}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {(activeTileModal === "categories"
                ? [
                    "Medicines (Tablets & Capsules)",
                    "Syrups & Suspensions",
                    "Injectables & IV Fluids",
                    "Surgicals & Consumables",
                  ]
                : ["Medicines", "Surgical", "General & Stationery"]
              ).map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5"
                >
                  <span className="font-semibold text-foreground">{name}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {PHARMACY_STORES_LIST.length} stores
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end">
            <Button type="button" onClick={() => setActiveTileModal(null)}>
              Done
            </Button>
          </div>
        </div>
      </AppFormModal>
    </div>
  );
}

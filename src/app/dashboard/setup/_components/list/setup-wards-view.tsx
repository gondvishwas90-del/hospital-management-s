"use client";

import React, { useMemo, useState } from "react";
import { BedDouble, Building2, CheckCircle2, Plus, Wrench } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computeWardOccupancy } from "@/features/ipd/services/ipd.service";
import { useSetup } from "@/features/setup/hooks/use-setup";
import { IPD_WARD_DEFINITIONS } from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";

export function SetupWardsView({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { config, wardPatients } = useSetup();
  const money = (n: number) => formatMoney(n, config.currencySymbol);

  const [selectedWardId, setSelectedWardId] = useState<string>("all");
  const [bedSearch, setBedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "available" | "occupied" | "maintenance"
  >("all");
  const [maintenanceBeds, setMaintenanceBeds] = useState<string[]>([]);

  const occ = useMemo(() => computeWardOccupancy(wardPatients), [wardPatients]);
  const occupiedBedSet = useMemo(
    () =>
      new Set(
        wardPatients
          .filter((w) => w.status === "Active")
          .map((w) => `${w.ward}|${w.bed}`)
      ),
    [wardPatients]
  );

  const visibleWards = IPD_WARD_DEFINITIONS.filter(
    (w) => selectedWardId === "all" || w.id === selectedWardId
  );

  const totalBeds = IPD_WARD_DEFINITIONS.reduce((s, w) => s + w.beds.length, 0);
  const maintCount = maintenanceBeds.length;
  const occCount = occ.occupiedBeds;
  const availCount = Math.max(0, totalBeds - occCount - maintCount);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Wards &amp; Beds</h1>
          <p className="text-xs text-muted-foreground">
            Ward, room and bed structure with live availability. Beds are occupied and released by IPD admissions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onToast("Use Room configuration from Ward setup modal")}
            className="gap-1.5 rounded-xl"
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Add Room</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => onToast("All 4 standard wards (25 beds) active")}
            className="gap-1.5 rounded-xl"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Ward</span>
          </Button>
        </div>
      </div>

      {/* 5 Metric Cards matching reference */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Total beds", value: totalBeds, icon: BedDouble, cls: "bg-muted text-foreground" },
          { label: "Occupied", value: occCount, icon: BedDouble, cls: "bg-[#e8eefd] text-[#2f55c9]" },
          { label: "Available", value: availCount, icon: CheckCircle2, cls: "bg-[#e4f5eb] text-[#136c45]" },
          { label: "Maintenance", value: maintCount, icon: Wrench, cls: "bg-[#fdf3e2] text-[#b06d0a]" },
          { label: "Occupancy", value: `${occ.occupancyPercent}%`, icon: Building2, cls: "bg-[#f0e9fc] text-[#7a4bc9]" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center gap-3 rounded-[18px] bg-card p-3.5 shadow-[var(--fy-shadow)]"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.cls}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">
                  {card.value}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {card.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ward Tabs + Status Filters */}
      <div className="space-y-3 rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap gap-2 border-b border-border pb-3 text-xs">
          <button
            type="button"
            onClick={() => setSelectedWardId("all")}
            className={`rounded-full px-3.5 py-1.5 font-semibold ${
              selectedWardId === "all"
                ? "bg-[#e8eefd] text-[#2f55c9]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All wards ({occCount}/{totalBeds})
          </button>
          {IPD_WARD_DEFINITIONS.map((w) => {
            const wOcc = w.beds.filter((b) =>
              occupiedBedSet.has(`${w.name}|${b}`)
            ).length;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWardId(w.id)}
                className={`rounded-full px-3.5 py-1.5 font-semibold ${
                  selectedWardId === w.id
                    ? "bg-[#e8eefd] text-[#2f55c9]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {w.name} ({wOcc}/{w.beds.length})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Input
            value={bedSearch}
            onChange={(e) => setBedSearch(e.target.value)}
            placeholder="Find room or bed no."
            className="max-w-xs"
          />
          {(
            [
              { id: "all", label: "All status" },
              { id: "available", label: "Available" },
              { id: "occupied", label: "Occupied" },
              { id: "maintenance", label: "Maintenance" },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`rounded-full px-3 py-1.5 font-semibold ${
                statusFilter === st.id
                  ? "bg-[#e8eefd] text-[#2f55c9]"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ward cards */}
      <div className="space-y-4">
        {visibleWards.map((w) => {
          const filteredBeds = w.beds.filter((b) => {
            if (bedSearch.trim() && !b.toLowerCase().includes(bedSearch.trim().toLowerCase())) {
              return false;
            }
            const isOcc = occupiedBedSet.has(`${w.name}|${b}`);
            const isMaint = maintenanceBeds.includes(`${w.name}|${b}`);
            if (statusFilter === "occupied" && !isOcc) return false;
            if (statusFilter === "maintenance" && !isMaint) return false;
            if (statusFilter === "available" && (isOcc || isMaint)) return false;
            return true;
          });
          const wOcc = w.beds.filter((b) =>
            occupiedBedSet.has(`${w.name}|${b}`)
          ).length;

          return (
            <div
              key={w.id}
              className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2f55c9] text-white">
                    <BedDouble className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {w.name}
                      </span>
                      <StatusBadge label={w.type} tone="blue" />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {w.floor} &middot; {money(w.dailyRate)} / day
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  {wOcc} / {w.beds.length} occupied
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
                {filteredBeds.map((bed) => {
                  const key = `${w.name}|${bed}`;
                  const isOcc = occupiedBedSet.has(key);
                  const isMaint = maintenanceBeds.includes(key);
                  return (
                    <button
                      key={bed}
                      type="button"
                      onClick={() => {
                        if (isOcc) {
                          onToast(`Bed ${bed} is currently occupied by an admitted patient`);
                          return;
                        }
                        setMaintenanceBeds((prev) =>
                          prev.includes(key)
                            ? prev.filter((x) => x !== key)
                            : [...prev, key]
                        );
                        onToast(
                          isMaint
                            ? `Marked bed ${bed} Available`
                            : `Marked bed ${bed} Maintenance`
                        );
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-3 text-xs font-bold transition ${
                        isOcc
                          ? "border-[#2f55c9] bg-[#eef2fd] text-[#2f55c9]"
                          : isMaint
                          ? "border-[#e8a317] bg-[#fdf3e2] text-[#b06d0a]"
                          : "border-[#2ea96b]/50 bg-[#e9f8ef] text-[#136c45]"
                      }`}
                    >
                      <BedDouble className="h-4 w-4 mb-1" />
                      <span>{bed}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

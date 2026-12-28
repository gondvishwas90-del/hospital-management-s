"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { FlaskConical, Pill, Settings, Wallet } from "lucide-react";
import { usePreferences } from "@/contexts/preferences-context";

interface WipeRouteMeta {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WIPE_ROUTES: Record<string, WipeRouteMeta> = {
  "/dashboard/pharmacy": {
    title: "Pharmacy",
    subtitle: "Opening the pharmacy…",
    icon: Pill,
  },
  "/dashboard/billing": {
    title: "Billing & Accounts",
    subtitle: "Opening billing & accounts…",
    icon: Wallet,
  },
  "/dashboard/laboratory": {
    title: "Laboratory",
    subtitle: "Opening the laboratory…",
    icon: FlaskConical,
  },
  "/dashboard/preferences": {
    title: "Settings",
    subtitle: "Opening settings…",
    icon: Settings,
  },
};

function getWipeMeta(path: string): WipeRouteMeta | null {
  for (const [prefix, meta] of Object.entries(WIPE_ROUTES)) {
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      return meta;
    }
  }
  return null;
}

interface WipeState {
  targetPath: string;
  meta: WipeRouteMeta;
  phase: "wipe-in" | "fade-out";
  instantCover: boolean;
}

const EASE_WIPE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function WorkspaceWipeTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const { effectivePrefs } = usePreferences();
  const [wipe, setWipe] = useState<WipeState | null>(null);
  const timersRef = useRef<number[]>([]);
  const lastPathnameRef = useRef(pathname);
  const activeWipeRef = useRef(false);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Fallback for programmatic navigation into a workspace / settings route
  useEffect(() => {
    const prev = lastPathnameRef.current;
    lastPathnameRef.current = pathname;
    if (prev === pathname) return;

    if (effectivePrefs.accessibility.reducedMotion) return;

    const meta = getWipeMeta(pathname);
    if (meta && !activeWipeRef.current) {
      activeWipeRef.current = true;
      const tShow = window.setTimeout(() => {
        setWipe({
          targetPath: pathname,
          meta,
          phase: "wipe-in",
          instantCover: true,
        });
      }, 0);
      const tFade = window.setTimeout(() => {
        setWipe((curr) => (curr ? { ...curr, phase: "fade-out" } : null));
      }, 680);
      const tDone = window.setTimeout(() => {
        activeWipeRef.current = false;
        setWipe(null);
      }, 1140);
      timersRef.current.push(tShow, tFade, tDone);
    }
  }, [effectivePrefs.accessibility.reducedMotion, pathname]);

  useEffect(() => {
    if (effectivePrefs.accessibility.reducedMotion) return;

    const handleDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = (e.target as HTMLElement | null)?.closest("a[href]");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#")) return;

      const cleanTarget = href.split("?")[0];
      if (cleanTarget === pathname) return;

      // Only trigger splash wipe when entering Pharmacy, Billing, Laboratory, or Settings.
      // Exiting back to /dashboard navigates directly with no curtain overlay.
      const targetMeta = getWipeMeta(cleanTarget);
      if (!targetMeta) return;

      e.preventDefault();
      clearTimers();
      activeWipeRef.current = true;
      setWipe({
        targetPath: href,
        meta: targetMeta,
        phase: "wipe-in",
        instantCover: false,
      });

      // Switch route invisibly while the sweeping curtain covers 100% of the screen
      const tPush = window.setTimeout(() => {
        lastPathnameRef.current = cleanTarget;
        router.push(href);
      }, 760);

      // Once progress bar finishes, fade out cleanly over the rendered workspace
      const tFade = window.setTimeout(() => {
        setWipe((curr) => (curr ? { ...curr, phase: "fade-out" } : null));
      }, 1150);

      const tEnd = window.setTimeout(() => {
        activeWipeRef.current = false;
        setWipe(null);
      }, 1620);

      timersRef.current.push(tPush, tFade, tEnd);
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () =>
      document.removeEventListener("click", handleDocumentClick, true);
  }, [clearTimers, effectivePrefs.accessibility.reducedMotion, pathname, router]);

  return (
    <AnimatePresence>
      {wipe && (
        <div
          key={`open-${wipe.targetPath}`}
          aria-hidden="true"
          className="pointer-events-auto fixed inset-0 z-[100]"
        >
          {/* Cinematic luminous leading-edge wipe veil */}
          {!wipe.instantCover && (
            <motion.div
              initial={{
                clipPath: "ellipse(0% 155% at 0% 50%)",
                opacity: 0.45,
              }}
              animate={{
                clipPath: "ellipse(135% 155% at 0% 50%)",
                opacity: wipe.phase === "fade-out" ? 0 : 0.45,
              }}
              transition={
                wipe.phase === "wipe-in"
                  ? { clipPath: { duration: 0.72, ease: EASE_WIPE } }
                  : { opacity: { duration: 0.42, ease: "easeOut" } }
              }
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(112deg, #002429 0%, color-mix(in srgb, var(--fy-a, #00bcd5) 65%, #002429) 100%)",
              }}
            />
          )}

          {/* Main curved sweep curtain with clean centered emblem & progress */}
          <motion.div
            initial={{
              clipPath: wipe.instantCover
                ? "ellipse(135% 150% at 0% 50%)"
                : "ellipse(0% 150% at 0% 50%)",
              opacity: 1,
            }}
            animate={{
              clipPath: "ellipse(135% 150% at 0% 50%)",
              opacity: wipe.phase === "fade-out" ? 0 : 1,
            }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={
              wipe.phase === "wipe-in"
                ? {
                    clipPath: {
                      duration: 0.85,
                      delay: wipe.instantCover ? 0 : 0.04,
                      ease: EASE_WIPE,
                    },
                    opacity: { duration: 0.15 },
                  }
                : {
                    opacity: { duration: 0.45, ease: "easeOut" },
                  }
            }
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{
              background:
                "linear-gradient(112deg, #00181c 0%, #002429 45%, color-mix(in srgb, var(--fy-a, #00bcd5) 36%, #002429) 100%)",
            }}
          >
            <div className="flex flex-col items-center text-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl text-[#eaf8ff]"
                style={{
                  background:
                    "linear-gradient(145deg, color-mix(in srgb, var(--fy-a, #00bcd5) 75%, #ffffff) 0%, var(--fy-a, #00bcd5) 55%, #006c7a 100%)",
                  boxShadow:
                    "0 0 46px color-mix(in srgb, var(--fy-a, #00bcd5) 48%, transparent), inset 0 1px 0 rgb(255 255 255 / 0.32)",
                }}
              >
                <wipe.meta.icon className="h-8 w-8" />
              </div>

              <div className="mt-4 text-[22px] font-bold tracking-[-0.02em] text-white">
                {wipe.meta.title}
              </div>
              <div className="mt-1 text-[13px] font-medium text-[#b3f6ff]/85">
                {wipe.meta.subtitle}
              </div>

              <div className="mt-4 h-[3px] w-32 overflow-hidden rounded-full bg-white/15">
                <motion.div
                  initial={{ width: wipe.instantCover ? "35%" : "0%" }}
                  animate={{ width: "100%" }}
                  transition={{
                    duration: wipe.instantCover ? 0.62 : 1.05,
                    ease: [0.25, 0.8, 0.25, 1],
                  }}
                  className="h-full rounded-full"
                  style={{ background: "var(--fy-a, #00bcd5)" }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

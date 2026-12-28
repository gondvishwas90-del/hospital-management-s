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

const EASE_CINEMA: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
      }, 820);
      const tDone = window.setTimeout(() => {
        activeWipeRef.current = false;
        setWipe(null);
      }, 1360);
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

      // Trigger cinematic splash only when entering Pharmacy, Billing, Laboratory, or Settings.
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

      // Switch routes invisibly after the curved curtain covers 100% of the screen
      const tPush = window.setTimeout(() => {
        lastPathnameRef.current = cleanTarget;
        router.push(href);
      }, 660);

      // Dissolve with a gentle lens zoom once the progress bar reaches 100%
      const tFade = window.setTimeout(() => {
        setWipe((curr) => (curr ? { ...curr, phase: "fade-out" } : null));
      }, 1180);

      const tEnd = window.setTimeout(() => {
        activeWipeRef.current = false;
        setWipe(null);
      }, 1720);

      timersRef.current.push(tPush, tFade, tEnd);
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () =>
      document.removeEventListener("click", handleDocumentClick, true);
  }, [clearTimers, effectivePrefs.accessibility.reducedMotion, pathname, router]);

  return (
    <AnimatePresence>
      {wipe && (
        <motion.div
          key={`open-${wipe.targetPath}`}
          aria-hidden="true"
          initial={{
            clipPath: wipe.instantCover
              ? "ellipse(135% 150% at 0% 50%)"
              : "ellipse(0% 150% at 0% 50%)",
            opacity: 1,
            scale: 1,
          }}
          animate={{
            clipPath: "ellipse(135% 150% at 0% 50%)",
            opacity: wipe.phase === "fade-out" ? 0 : 1,
            scale: wipe.phase === "fade-out" ? 1.03 : 1,
          }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={
            wipe.phase === "wipe-in"
              ? {
                  clipPath: { duration: 0.68, ease: EASE_CINEMA },
                  opacity: { duration: 0.18 },
                  scale: { duration: 0.68, ease: EASE_CINEMA },
                }
              : {
                  opacity: { duration: 0.52, ease: "easeInOut" },
                  scale: { duration: 0.52, ease: "easeOut" },
                }
          }
          className="pointer-events-auto fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{
            background:
              "linear-gradient(112deg, #001317 0%, #002429 44%, color-mix(in srgb, var(--fy-a, #00bcd5) 34%, #002429) 100%)",
          }}
        >
          {/* Ambient studio glow */}
          <motion.div
            initial={{ opacity: 0.35, scale: 0.82 }}
            animate={{ opacity: [0.45, 0.72, 0.55], scale: 1.08 }}
            transition={{ duration: 1.3, ease: "easeOut" }}
            className="pointer-events-none absolute h-[460px] w-[460px] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--fy-a, #00bcd5) 28%, transparent) 0%, transparent 70%)",
            }}
          />

          {/* Subtle expanding concentric halo ring */}
          <motion.div
            initial={{ opacity: 0.28, scale: 0.75 }}
            animate={{ opacity: 0, scale: 1.7 }}
            transition={{ duration: 1.25, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-40 w-40 rounded-full border border-[#b3f6ff]/25"
          />

          <div className="relative flex flex-col items-center text-center">
            {/* Glowing emblem with specular shimmer */}
            <motion.div
              initial={{ opacity: 0.65, scale: 0.86, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.52, ease: EASE_CINEMA }}
              className="relative flex h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-[20px] text-[#eaf8ff]"
              style={{
                background:
                  "linear-gradient(145deg, color-mix(in srgb, var(--fy-a, #00bcd5) 75%, #ffffff) 0%, var(--fy-a, #00bcd5) 54%, #005b66 100%)",
                boxShadow:
                  "0 0 58px color-mix(in srgb, var(--fy-a, #00bcd5) 52%, transparent), inset 0 1px 0 rgb(255 255 255 / 0.36)",
              }}
            >
              <motion.span
                initial={{ x: "-130%" }}
                animate={{ x: "160%" }}
                transition={{ duration: 0.9, delay: 0.22, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 w-10 -skew-x-20 bg-gradient-to-r from-transparent via-white/35 to-transparent"
              />
              <wipe.meta.icon className="relative h-8 w-8" />
            </motion.div>

            {/* Title reveal */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.1, ease: EASE_CINEMA }}
              className="mt-5 text-[24px] font-bold tracking-[-0.025em] text-white"
            >
              {wipe.meta.title}
            </motion.div>

            {/* Subtitle reveal */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: EASE_CINEMA }}
              className="mt-1 text-[13px] font-medium tracking-[0.01em] text-[#b3f6ff]/85"
            >
              {wipe.meta.subtitle}
            </motion.div>

            {/* Luminous progress track */}
            <div className="mt-5 h-[3px] w-40 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ width: wipe.instantCover ? "30%" : "0%" }}
                animate={{ width: "100%" }}
                transition={{
                  duration: wipe.instantCover ? 0.72 : 1.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, var(--fy-a, #00bcd5), #b3f6ff)",
                  boxShadow: "0 0 12px var(--fy-a, #00bcd5)",
                }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

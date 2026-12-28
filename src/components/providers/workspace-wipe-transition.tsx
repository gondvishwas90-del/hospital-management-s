"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  FlaskConical,
  Pill,
  Settings,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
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
  "/dashboard/setup": {
    title: "Setup",
    subtitle: "Opening hospital setup…",
    icon: SlidersHorizontal,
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

type WipeState =
  | {
      kind: "open";
      targetPath: string;
      meta: WipeRouteMeta;
      phase: "wipe-in" | "fade-out";
    }
  | {
      kind: "close";
      targetPath: string;
      meta: WipeRouteMeta;
      phase: "wipe-out";
    };

export function WorkspaceWipeTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const { effectivePrefs } = usePreferences();
  const [wipe, setWipe] = useState<WipeState | null>(null);
  const timersRef = useRef<number[]>([]);
  const lastPathnameRef = useRef(pathname);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Fallback for programmatic navigation into a wipe route
  useEffect(() => {
    const prev = lastPathnameRef.current;
    lastPathnameRef.current = pathname;
    if (prev === pathname) return;

    const meta = getWipeMeta(pathname);
    if (meta && !wipe) {
      const tFade = window.setTimeout(() => {
        setWipe((curr) =>
          curr && curr.kind === "open" ? { ...curr, phase: "fade-out" } : null
        );
      }, 260);
      const tDone = window.setTimeout(() => setWipe(null), 540);
      const tShow = window.setTimeout(() => {
        setWipe({
          kind: "open",
          targetPath: pathname,
          meta,
          phase: "wipe-in",
        });
      }, 0);
      timersRef.current.push(tShow, tFade, tDone);
    }
  }, [pathname, wipe]);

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

      const targetMeta = getWipeMeta(cleanTarget);
      const currentMeta = getWipeMeta(pathname);

      // Case 1: Opening Billing / Pharmacy / Laboratory / Settings / Setup
      if (targetMeta) {
        e.preventDefault();
        clearTimers();
        setWipe({
          kind: "open",
          targetPath: href,
          meta: targetMeta,
          phase: "wipe-in",
        });

        const tPush = window.setTimeout(() => {
          lastPathnameRef.current = cleanTarget;
          router.push(href);
        }, 210);

        const tFade = window.setTimeout(() => {
          setWipe((curr) =>
            curr && curr.kind === "open"
              ? { ...curr, phase: "fade-out" }
              : curr
          );
        }, 430);

        const tEnd = window.setTimeout(() => {
          setWipe(null);
        }, 700);

        timersRef.current.push(tPush, tFade, tEnd);
        return;
      }

      // Case 2: Closing back to Hospital Dashboard from a Workspace / Settings
      if (currentMeta && cleanTarget === "/dashboard") {
        e.preventDefault();
        clearTimers();
        setWipe({
          kind: "close",
          targetPath: href,
          meta: currentMeta,
          phase: "wipe-out",
        });

        const tPush = window.setTimeout(() => {
          lastPathnameRef.current = cleanTarget;
          router.push(href);
        }, 120);

        const tEnd = window.setTimeout(() => {
          setWipe(null);
        }, 420);

        timersRef.current.push(tPush, tEnd);
      }
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () =>
      document.removeEventListener("click", handleDocumentClick, true);
  }, [clearTimers, effectivePrefs.accessibility.reducedMotion, pathname, router]);

  return (
    <AnimatePresence>
      {wipe && wipe.kind === "open" && (
        <motion.div
          key={`open-${wipe.targetPath}`}
          aria-hidden="true"
          initial={{
            clipPath: "polygon(0 0, 0% 0, -14% 100%, 0 100%)",
            opacity: 1,
          }}
          animate={
            wipe.phase === "wipe-in"
              ? {
                  clipPath: "polygon(0 0, 114% 0, 100% 100%, 0 100%)",
                  opacity: 1,
                }
              : {
                  clipPath: "polygon(0 0, 114% 0, 100% 100%, 0 100%)",
                  opacity: 0,
                }
          }
          exit={{ opacity: 0 }}
          transition={
            wipe.phase === "wipe-in"
              ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0.26, ease: "easeOut" }
          }
          className="pointer-events-auto fixed inset-0 z-[100] flex flex-col items-center justify-center"
          style={{
            background:
              "radial-gradient(85% 75% at 88% 45%, color-mix(in srgb, var(--fy-a, #00bcd5) 42%, #002429), #002429 74%)",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-[#eaf8ff]"
              style={{
                background:
                  "linear-gradient(135deg, var(--fy-a, #00bcd5), #006c7a)",
                boxShadow:
                  "0 0 42px color-mix(in srgb, var(--fy-a, #00bcd5) 55%, transparent), inset 0 1px 0 rgb(255 255 255 / 0.28)",
              }}
            >
              <wipe.meta.icon className="h-8 w-8" />
            </div>

            <div className="mt-4 text-[22px] font-bold tracking-[-0.02em] text-white">
              {wipe.meta.title}
            </div>
            <div className="mt-1 text-xs font-medium text-[#b3f6ff]">
              {wipe.meta.subtitle}
            </div>

            <div className="mt-4 h-[3px] w-32 overflow-hidden rounded-full bg-white/20">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ background: "var(--fy-a, #00bcd5)" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}

      {wipe && wipe.kind === "close" && (
        <motion.div
          key="close-wipe"
          aria-hidden="true"
          initial={{
            clipPath: "polygon(0 0, 114% 0, 100% 100%, 0 100%)",
            opacity: 0.96,
          }}
          animate={{
            clipPath: "polygon(0 0, 0% 0, -14% 100%, 0 100%)",
            opacity: 0.96,
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[100]"
          style={{
            background:
              "linear-gradient(125deg, #002429 0%, color-mix(in srgb, var(--fy-a, #00bcd5) 45%, #002429) 100%)",
          }}
        />
      )}
    </AnimatePresence>
  );
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useHms } from "@/contexts/hms-context";
import {
  DEFAULT_USER_PREFERENCES,
  getContrastTextHex,
  isTimeInDarkSchedule,
  mergePreferences,
} from "@/lib/constants/preferences-defaults";
import type { UserPreferences } from "@/types/preferences.types";

const STORAGE_PREFIX = "hms_preferences_v1";
const LAST_ROUTE_KEY = "hms_last_route_v1";

function getStorageKey(userEmail: string) {
  const clean = (userEmail || "default").trim().toLowerCase();
  return `${STORAGE_PREFIX}::${clean}`;
}

function getPrevStorageKey(userEmail: string) {
  return `${getStorageKey(userEmail)}::prev`;
}

interface PreferencesContextValue {
  savedPrefs: UserPreferences;
  draftPrefs: UserPreferences;
  effectivePrefs: UserPreferences;
  resolvedTheme: "light" | "dark";
  autoSave: boolean;
  setAutoSave: (val: boolean) => void;
  livePreview: boolean;
  setLivePreview: (val: boolean) => void;
  hasUnsavedChanges: boolean;
  canRestorePrevious: boolean;
  activeUserKey: string;
  switchUserAccount: (email: string) => void;
  updateSection: <K extends keyof UserPreferences>(
    section: K,
    patch: Partial<UserPreferences[K]>
  ) => void;
  saveChanges: () => void;
  cancelChanges: () => void;
  restorePrevious: () => void;
  resetToDefaults: () => void;
  recordLastRoute: (path: string) => void;
  getLastRoute: () => string;
  playNotificationSound: () => void;
  sendTestPushNotification: (title?: string, body?: string) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeUserKey, setActiveUserKey] = useState("admin@hms.local");
  const [savedPrefs, setSavedPrefs] = useState<UserPreferences>(
    DEFAULT_USER_PREFERENCES
  );
  const [draftPrefs, setDraftPrefs] = useState<UserPreferences>(
    DEFAULT_USER_PREFERENCES
  );
  const [previousPrefs, setPreviousPrefs] = useState<UserPreferences | null>(
    null
  );
  const [autoSave, setAutoSave] = useState(true);
  const [livePreview, setLivePreview] = useState(true);
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [scheduleTick, setScheduleTick] = useState(0);

  // Hydrate per-user preferences from localStorage on mount or user switch
  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(getStorageKey(activeUserKey));
        const parsed = raw ? (JSON.parse(raw) as Partial<UserPreferences>) : null;
        const hydrated = mergePreferences(parsed);
        setSavedPrefs(hydrated);
        setDraftPrefs(hydrated);

        const prevRaw = window.localStorage.getItem(getPrevStorageKey(activeUserKey));
        setPreviousPrefs(
          prevRaw ? mergePreferences(JSON.parse(prevRaw)) : null
        );
      } catch {
        const fallback = mergePreferences(null);
        setSavedPrefs(fallback);
        setDraftPrefs(fallback);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [activeUserKey]);

  // Listen to OS prefers-color-scheme
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const initId = window.setTimeout(() => setSystemPrefersDark(mq.matches), 0);
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => {
      window.clearTimeout(initId);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  // Re-evaluate auto-schedule every 30s
  useEffect(() => {
    const id = window.setInterval(() => setScheduleTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const effectivePrefs = useMemo(
    () => (autoSave || livePreview ? draftPrefs : savedPrefs),
    [autoSave, draftPrefs, livePreview, savedPrefs]
  );

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draftPrefs) !== JSON.stringify(savedPrefs),
    [draftPrefs, savedPrefs]
  );

  const resolvedTheme = useMemo<"light" | "dark">(() => {
    const mode = effectivePrefs.appearance.themeMode;
    void scheduleTick;
    if (mode === "dark") return "dark";
    if (mode === "light") return "light";
    if (mode === "system") return systemPrefersDark ? "dark" : "light";
    return isTimeInDarkSchedule(
      effectivePrefs.appearance.scheduleDarkStart,
      effectivePrefs.appearance.scheduleLightStart
    )
      ? "dark"
      : "light";
  }, [
    effectivePrefs.appearance.scheduleDarkStart,
    effectivePrefs.appearance.scheduleLightStart,
    effectivePrefs.appearance.themeMode,
    scheduleTick,
    systemPrefersDark,
  ]);

  const persistSnapshot = useCallback(
    (next: UserPreferences, prevForRestore?: UserPreferences) => {
      if (typeof window === "undefined") return;
      try {
        if (prevForRestore) {
          window.localStorage.setItem(
            getPrevStorageKey(activeUserKey),
            JSON.stringify(prevForRestore)
          );
          setPreviousPrefs(prevForRestore);
        }
        window.localStorage.setItem(
          getStorageKey(activeUserKey),
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    [activeUserKey]
  );

  const updateSection = useCallback(
    <K extends keyof UserPreferences>(
      section: K,
      patch: Partial<UserPreferences[K]>
    ) => {
      setDraftPrefs((cur) => {
        const next: UserPreferences = {
          ...cur,
          [section]: {
            ...cur[section],
            ...patch,
          },
        };
        if (autoSave) {
          setSavedPrefs((oldSaved) => {
            persistSnapshot(next, oldSaved);
            return next;
          });
        }
        return next;
      });
    },
    [autoSave, persistSnapshot]
  );

  const saveChanges = useCallback(() => {
    persistSnapshot(draftPrefs, savedPrefs);
    setSavedPrefs(draftPrefs);
  }, [draftPrefs, persistSnapshot, savedPrefs]);

  const cancelChanges = useCallback(() => {
    setDraftPrefs(savedPrefs);
  }, [savedPrefs]);

  const restorePrevious = useCallback(() => {
    if (!previousPrefs) return;
    persistSnapshot(previousPrefs, savedPrefs);
    setSavedPrefs(previousPrefs);
    setDraftPrefs(previousPrefs);
  }, [persistSnapshot, previousPrefs, savedPrefs]);

  const resetToDefaults = useCallback(() => {
    const fresh = mergePreferences(null);
    persistSnapshot(fresh, savedPrefs);
    setSavedPrefs(fresh);
    setDraftPrefs(fresh);
  }, [persistSnapshot, savedPrefs]);

  const switchUserAccount = useCallback((email: string) => {
    const nextKey = (email || "admin@hms.local").trim().toLowerCase();
    setActiveUserKey(nextKey);
  }, []);

  const recordLastRoute = useCallback(
    (path: string) => {
      if (typeof window === "undefined") return;
      if (!path.startsWith("/dashboard")) return;
      try {
        window.localStorage.setItem(
          `${LAST_ROUTE_KEY}::${activeUserKey}`,
          path
        );
      } catch {
        // Ignore storage errors
      }
    },
    [activeUserKey]
  );

  const getLastRoute = useCallback(() => {
    if (typeof window === "undefined") return "/dashboard";
    try {
      return (
        window.localStorage.getItem(`${LAST_ROUTE_KEY}::${activeUserKey}`) ||
        "/dashboard"
      );
    } catch {
      return "/dashboard";
    }
  }, [activeUserKey]);

  const playNotificationSound = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!effectivePrefs.notifications.soundAlerts) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Ignore audio block errors
    }
  }, [effectivePrefs.notifications.soundAlerts]);

  const sendTestPushNotification = useCallback(
    async (
      title = "HMS Notification",
      body = "Live clinical & operational alerts are enabled."
    ) => {
      if (typeof window === "undefined" || !("Notification" in window)) return;
      if (!effectivePrefs.notifications.pushAlerts) return;
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
      if (Notification.permission === "granted") {
        new Notification(title, { body });
      }
    },
    [effectivePrefs.notifications.pushAlerts]
  );

  // Global DOM CSS Variable + Data Attribute Synchronization
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const {
      appearance,
      layout,
      typography,
      components,
      background,
      accessibility,
      tables,
      regional,
    } = effectivePrefs;

    // Accent & contrast-safe foreground on accent
    const accentHex = /^#[0-9a-fA-F]{6}$/.test(appearance.accentHex)
      ? appearance.accentHex
      : "#00bcd5";
    root.style.setProperty("--fy-a", accentHex);
    root.style.setProperty("--fy-on-accent", getContrastTextHex(accentHex));

    // Radius mapping
    const radiusMap = {
      sharp: { card: "4px", control: "4px", pill: "6px" },
      small: { card: "10px", control: "8px", pill: "10px" },
      medium: { card: "16px", control: "12px", pill: "14px" },
      rounded: { card: "22px", control: "14px", pill: "9999px" },
    }[appearance.borderRadius];
    root.style.setProperty("--fy-radius-card", radiusMap.card);
    root.style.setProperty("--fy-radius-control", radiusMap.control);
    root.style.setProperty("--fy-radius-pill", radiusMap.pill);

    // Shadow mapping
    const shadowMap = {
      none: "none",
      subtle:
        resolvedTheme === "dark"
          ? "0 1px 2px rgb(0 0 0 / 0.25), 0 6px 14px -10px rgb(0 0 0 / 0.5)"
          : "0 1px 2px rgb(19 26 21 / 0.04), 0 8px 20px -12px rgb(19 26 21 / 0.08)",
      medium:
        resolvedTheme === "dark"
          ? "0 4px 10px rgb(0 0 0 / 0.35), 0 18px 36px -14px rgb(0 0 0 / 0.75)"
          : "0 4px 10px rgb(19 26 21 / 0.06), 0 16px 34px -14px rgb(19 26 21 / 0.16)",
    }[appearance.shadowLevel];
    root.style.setProperty("--fy-shadow", shadowMap);

    // Density spacing scale
    const densityScale =
      appearance.density === "compact"
        ? "0.85"
        : appearance.density === "comfortable"
        ? "1.14"
        : "1";
    root.style.setProperty("--fy-density-scale", densityScale);

    // Typography
    const fontFamilyMap = {
      jakarta: "var(--font-jakarta-sans), ui-sans-serif, system-ui, sans-serif",
      inter: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
      roboto: "var(--font-roboto), ui-sans-serif, system-ui, sans-serif",
      system:
        'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    };
    root.style.setProperty("--fy-font-family", fontFamilyMap[typography.fontFamily]);

    const sizeBase =
      typography.fontSize === "small"
        ? 14
        : typography.fontSize === "large"
        ? 16.5
        : 15;
    const accessBoost = accessibility.largerText ? 1.08 : 1;
    const effectivePx = (sizeBase * (typography.textScale / 100) * accessBoost).toFixed(2);
    root.style.setProperty("--fy-font-size", `${effectivePx}px`);
    root.style.fontSize = `${Math.round((sizeBase * (typography.textScale / 100) * accessBoost * 16) / 15)}px`;

    const weightMap = { regular: "400", medium: "500", bold: "600" };
    root.style.setProperty("--fy-font-weight", weightMap[typography.fontWeight]);

    // Background customization
    if (background.mode === "solid") {
      root.style.setProperty("--fy-bg-override", background.solidColor);
      root.style.removeProperty("--fy-bg-image");
    } else if (background.mode === "custom") {
      root.style.setProperty("--fy-bg-override", background.customHex);
      root.style.removeProperty("--fy-bg-image");
    } else if (background.mode === "image" && background.imageDataUrl) {
      root.style.removeProperty("--fy-bg-override");
      root.style.setProperty("--fy-bg-image", `url("${background.imageDataUrl}")`);
    } else {
      root.style.removeProperty("--fy-bg-override");
      root.style.removeProperty("--fy-bg-image");
    }

    // Global data attributes for pure-CSS component styling
    root.dataset.theme = resolvedTheme;
    root.dataset.density = appearance.density;
    root.dataset.radius = appearance.borderRadius;
    root.dataset.cardStyle = appearance.cardAppearance;
    root.dataset.buttonStyle = appearance.buttonAppearance;
    root.dataset.shadowLevel = appearance.shadowLevel;
    root.dataset.sidebarPos = layout.sidebarPosition;
    root.dataset.navStyle = layout.navStyle;
    root.dataset.contentWidth = layout.contentWidth;
    root.dataset.inputStyle = components.inputStyle;
    root.dataset.dropdownStyle = components.dropdownStyle;
    root.dataset.tableStyle = components.tableStyle;
    root.dataset.tableHeight = tables.rowHeight;
    root.dataset.tableSticky = String(tables.stickyHeader);
    root.dataset.checkboxStyle = components.checkboxStyle;
    root.dataset.toggleStyle = components.toggleStyle;
    root.dataset.modalStyle = components.modalStyle;
    root.dataset.tooltipStyle = components.tooltipStyle;
    root.dataset.dividerStyle = components.dividerStyle;
    root.dataset.bgMode = background.mode;
    root.dataset.bgPattern = background.pattern;
    root.dataset.sidebarTransparent = String(background.transparentSidebar);
    root.dataset.highContrast = String(accessibility.highContrast);
    root.dataset.reducedMotion = String(accessibility.reducedMotion);
    root.dataset.enhancedFocus = String(accessibility.enhancedFocus);
    root.dataset.colorBlind = String(accessibility.colorBlindFriendly);
    root.dataset.keyboardNav = String(accessibility.keyboardNavigation);
    root.lang = regional.language;
  }, [effectivePrefs, resolvedTheme]);

  return (
    <PreferencesContext.Provider
      value={{
        savedPrefs,
        draftPrefs,
        effectivePrefs,
        resolvedTheme,
        autoSave,
        setAutoSave,
        livePreview,
        setLivePreview,
        hasUnsavedChanges,
        canRestorePrevious: Boolean(previousPrefs),
        activeUserKey,
        switchUserAccount,
        updateSection,
        saveChanges,
        cancelChanges,
        restorePrevious,
        resetToDefaults,
        recordLastRoute,
        getLastRoute,
        playNotificationSound,
        sendTestPushNotification,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

/**
 * Keeps HmsContext synchronized with persisted UserPreferences (theme, accent,
 * language, admin profile) and enforces global Session Timeout inactivity lock.
 */
export function PreferencesHmsBridge() {
  const {
    effectivePrefs,
    resolvedTheme,
    switchUserAccount,
  } = usePreferences();
  const {
    config,
    updateConfig,
    setTheme,
    setAccent,
    setLocale,
    signedOut,
    setSignedOut,
  } = useHms();

  // Sync theme, accent, language & user profile into HmsProvider
  useEffect(() => {
    setTheme(resolvedTheme);
  }, [resolvedTheme, setTheme]);

  useEffect(() => {
    setAccent(effectivePrefs.appearance.accentHex);
  }, [effectivePrefs.appearance.accentHex, setAccent]);

  useEffect(() => {
    setLocale(effectivePrefs.regional.language);
  }, [effectivePrefs.regional.language, setLocale]);

  useEffect(() => {
    const nextName = effectivePrefs.profile.fullName.trim();
    const nextEmail = effectivePrefs.profile.email.trim();
    if (
      (nextName && nextName !== config.adminName) ||
      (nextEmail && nextEmail !== config.adminEmail)
    ) {
      updateConfig({
        adminName: nextName || config.adminName,
        adminEmail: nextEmail || config.adminEmail,
      });
    }
  }, [
    config.adminEmail,
    config.adminName,
    effectivePrefs.profile.email,
    effectivePrefs.profile.fullName,
    updateConfig,
  ]);

  // Switch stored preference bucket when user changes account on login/setup
  useEffect(() => {
    if (config.adminEmail) {
      switchUserAccount(config.adminEmail);
    }
  }, [config.adminEmail, switchUserAccount]);

  // Global Session Inactivity Timeout across all pages
  useEffect(() => {
    const mins = effectivePrefs.security.sessionTimeoutMinutes;
    if (!mins || signedOut) return;
    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setSignedOut(true);
      }, mins * 60 * 1000);
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    for (const ev of events) {
      window.addEventListener(ev, resetTimer, { passive: true });
    }
    resetTimer();
    return () => {
      clearTimeout(timer);
      for (const ev of events) {
        window.removeEventListener(ev, resetTimer);
      }
    };
  }, [effectivePrefs.security.sessionTimeoutMinutes, setSignedOut, signedOut]);

  return null;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}


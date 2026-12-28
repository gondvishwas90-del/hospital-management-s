import type { UserPreferences } from "@/types/preferences.types";

export const ACCENT_PRESETS = [
  { id: "#00bcd5", label: "Aqua Cyan" },
  { id: "#0f766e", label: "Teal" },
  { id: "#1f4fa8", label: "Ocean" },
  { id: "#1d7347", label: "Forest" },
  { id: "#b1491d", label: "Ember" },
  { id: "#6d28d9", label: "Violet" },
  { id: "#be123c", label: "Rose" },
  { id: "#334155", label: "Slate" },
  { id: "#4338ca", label: "Indigo" },
] as const;

export const SOLID_BACKGROUND_PRESETS = [
  { id: "#eaf8ff", label: "Frost Ice" },
  { id: "#b3f6ff", label: "Aqua Mist" },
  { id: "#e9ebe9", label: "Fernly Mist" },
  { id: "#f4f1ea", label: "Warm Linen" },
  { id: "#002429", label: "Deep Ocean" },
  { id: "#00161a", label: "Abyssal Dark" },
] as const;

export const LANDING_ROUTE_OPTIONS = [
  { value: "/dashboard", label: "Dashboard" },
  { value: "/dashboard/reception", label: "Reception Desk" },
  { value: "/dashboard/doctor", label: "Doctor Queue" },
  { value: "/dashboard/ipd", label: "IPD & Nursing" },
  { value: "/dashboard/billing", label: "Billing & Accounts" },
  { value: "/dashboard/pharmacy", label: "Medical / Pharmacy" },
  { value: "/dashboard/laboratory", label: "Laboratory" },
  { value: "/dashboard/reports", label: "Reports" },
] as const;

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  profile: {
    fullName: "System Administrator",
    email: "admin@hms.local",
    phone: "+91 98200 11223",
    username: "sysadmin",
    avatarDataUrl: "",
  },
  notifications: {
    emailAlerts: true,
    inAppAlerts: true,
    pushAlerts: false,
    soundAlerts: true,
    taskAlerts: true,
    reminderAlerts: true,
    systemAlerts: true,
    frequency: "instant",
  },
  appearance: {
    themeMode: "light",
    scheduleDarkStart: "19:00",
    scheduleLightStart: "07:00",
    accentHex: "#00bcd5",
    density: "standard",
    borderRadius: "rounded",
    cardAppearance: "elevated",
    buttonAppearance: "solid",
    shadowLevel: "subtle",
  },
  layout: {
    sidebarPosition: "left",
    sidebarBehavior: "expanded",
    navStyle: "default",
    contentWidth: "wide",
    dashboardLayout: "grid",
    defaultLandingPage: "dashboard",
    customLandingRoute: "/dashboard",
  },
  typography: {
    fontFamily: "jakarta",
    fontSize: "medium",
    fontWeight: "regular",
    textScale: 100,
  },
  components: {
    inputStyle: "default",
    dropdownStyle: "default",
    tableStyle: "default",
    checkboxStyle: "rounded",
    toggleStyle: "default",
    modalStyle: "rounded",
    tooltipStyle: "dark",
    dividerStyle: "subtle",
  },
  background: {
    mode: "default",
    solidColor: "#eaf8ff",
    customHex: "#eaf8ff",
    pattern: "dots",
    imageDataUrl: "",
    transparentSidebar: false,
  },
  accessibility: {
    highContrast: false,
    largerText: false,
    reducedMotion: false,
    enhancedFocus: false,
    colorBlindFriendly: false,
    keyboardNavigation: true,
    screenReaderHints: true,
  },
  regional: {
    language: "en",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12h",
    autoTimezone: true,
    timezone: "Asia/Kolkata",
    weekStartsOn: "monday",
    numberFormat: "1,000.00",
  },
  dashboard: {
    showStats: true,
    showCharts: true,
    showQueue: true,
    showLowStock: true,
    showActivity: true,
    defaultView: "summary",
    widgetOrder: ["stats", "charts", "operations"],
  },
  tables: {
    rowsPerPage: 25,
    rowHeight: "medium",
    stickyHeader: true,
    defaultSortOrder: "desc",
    showRowNumbers: false,
    compactColumns: false,
  },
  security: {
    sessionTimeoutMinutes: 30,
    maskSensitiveContact: false,
  },
  exports: {
    defaultFormat: "csv",
  },
};

export function getContrastTextHex(hex: string): "#ffffff" | "#002429" {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? "#002429" : "#ffffff";
}

export function isTimeInDarkSchedule(darkStart: string, lightStart: string): boolean {
  const now = new Date();
  const curMins = now.getHours() * 60 + now.getMinutes();
  const parseMins = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };
  const dMins = parseMins(darkStart);
  const lMins = parseMins(lightStart);
  if (dMins === lMins) return false;
  if (dMins > lMins) {
    return curMins >= dMins || curMins < lMins;
  }
  return curMins >= dMins && curMins < lMins;
}

export function mergePreferences(
  stored?: Partial<UserPreferences> | null
): UserPreferences {
  if (!stored) return structuredClone(DEFAULT_USER_PREFERENCES);
  return {
    profile: { ...DEFAULT_USER_PREFERENCES.profile, ...stored.profile },
    notifications: {
      ...DEFAULT_USER_PREFERENCES.notifications,
      ...stored.notifications,
    },
    appearance: {
      ...DEFAULT_USER_PREFERENCES.appearance,
      ...stored.appearance,
    },
    layout: { ...DEFAULT_USER_PREFERENCES.layout, ...stored.layout },
    typography: {
      ...DEFAULT_USER_PREFERENCES.typography,
      ...stored.typography,
    },
    components: {
      ...DEFAULT_USER_PREFERENCES.components,
      ...stored.components,
    },
    background: {
      ...DEFAULT_USER_PREFERENCES.background,
      ...stored.background,
    },
    accessibility: {
      ...DEFAULT_USER_PREFERENCES.accessibility,
      ...stored.accessibility,
    },
    regional: { ...DEFAULT_USER_PREFERENCES.regional, ...stored.regional },
    dashboard: {
      ...DEFAULT_USER_PREFERENCES.dashboard,
      ...stored.dashboard,
    },
    tables: { ...DEFAULT_USER_PREFERENCES.tables, ...stored.tables },
    security: { ...DEFAULT_USER_PREFERENCES.security, ...stored.security },
    exports: { ...DEFAULT_USER_PREFERENCES.exports, ...stored.exports },
  };
}

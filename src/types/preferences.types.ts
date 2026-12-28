export type PreferenceThemeMode = "light" | "dark" | "system" | "schedule";
export type InterfaceDensity = "comfortable" | "standard" | "compact";
export type RadiusPreset = "sharp" | "small" | "medium" | "rounded";
export type CardAppearance = "flat" | "bordered" | "elevated";
export type ButtonAppearance = "solid" | "outline" | "soft";
export type ShadowLevel = "none" | "subtle" | "medium";

export type SidebarPosition = "left" | "right";
export type SidebarBehavior = "expanded" | "collapsed" | "auto";
export type NavStyle = "default" | "icon-only" | "icon-text";
export type ContentWidthMode = "compact" | "standard" | "wide" | "full";
export type DashboardLayoutMode = "grid" | "list";
export type LandingPageMode = "dashboard" | "last-opened" | "custom";

export type FontFamilyChoice = "jakarta" | "inter" | "roboto" | "system";
export type FontSizeChoice = "small" | "medium" | "large";
export type FontWeightChoice = "regular" | "medium" | "bold";
export type TextScaleChoice = 90 | 100 | 110 | 120;

export type FieldAppearance = "default" | "outlined" | "filled";
export type TableAppearance = "default" | "bordered" | "minimal";
export type CheckboxAppearance = "square" | "rounded";
export type ToggleAppearance = "default" | "compact";
export type ModalAppearance = "standard" | "rounded";
export type TooltipAppearance = "light" | "dark";
export type DividerAppearance = "none" | "subtle" | "visible";

export type WorkspaceBackgroundMode =
  | "default"
  | "solid"
  | "custom"
  | "pattern"
  | "image";
export type BackgroundPatternKind = "dots" | "grid" | "diagonal";

export type SupportedLanguage = "en" | "hi" | "mr";
export type DateFormatOption = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
export type TimeFormatOption = "12h" | "24h";
export type WeekStartOption = "sunday" | "monday" | "saturday";
export type NumberFormatOption = "1,000.00" | "1.000,00" | "1 000,00";

export type NotificationFrequency = "instant" | "daily" | "weekly";
export type ExportFormatOption = "csv" | "excel" | "pdf";
export type RowsPerPageOption = 10 | 25 | 50 | 100;
export type TableRowHeightOption = "small" | "medium" | "large";
export type DashboardWidgetKey = "stats" | "charts" | "operations";

export interface ProfilePreferences {
  fullName: string;
  email: string;
  phone: string;
  username: string;
  avatarDataUrl: string;
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  inAppAlerts: boolean;
  pushAlerts: boolean;
  soundAlerts: boolean;
  taskAlerts: boolean;
  reminderAlerts: boolean;
  systemAlerts: boolean;
  frequency: NotificationFrequency;
}

export interface AppearancePreferences {
  themeMode: PreferenceThemeMode;
  scheduleDarkStart: string; // HH:MM
  scheduleLightStart: string; // HH:MM
  accentHex: string;
  density: InterfaceDensity;
  borderRadius: RadiusPreset;
  cardAppearance: CardAppearance;
  buttonAppearance: ButtonAppearance;
  shadowLevel: ShadowLevel;
}

export interface LayoutPreferences {
  sidebarPosition: SidebarPosition;
  sidebarBehavior: SidebarBehavior;
  navStyle: NavStyle;
  contentWidth: ContentWidthMode;
  dashboardLayout: DashboardLayoutMode;
  defaultLandingPage: LandingPageMode;
  customLandingRoute: string;
}

export interface TypographyPreferences {
  fontFamily: FontFamilyChoice;
  fontSize: FontSizeChoice;
  fontWeight: FontWeightChoice;
  textScale: TextScaleChoice;
}

export interface ComponentStylePreferences {
  inputStyle: FieldAppearance;
  dropdownStyle: FieldAppearance;
  tableStyle: TableAppearance;
  checkboxStyle: CheckboxAppearance;
  toggleStyle: ToggleAppearance;
  modalStyle: ModalAppearance;
  tooltipStyle: TooltipAppearance;
  dividerStyle: DividerAppearance;
}

export interface BackgroundPreferences {
  mode: WorkspaceBackgroundMode;
  solidColor: string;
  customHex: string;
  pattern: BackgroundPatternKind;
  imageDataUrl: string;
  transparentSidebar: boolean;
}

export interface AccessibilityPreferences {
  highContrast: boolean;
  largerText: boolean;
  reducedMotion: boolean;
  enhancedFocus: boolean;
  colorBlindFriendly: boolean;
  keyboardNavigation: boolean;
  screenReaderHints: boolean;
}

export interface RegionalPreferences {
  language: SupportedLanguage;
  dateFormat: DateFormatOption;
  timeFormat: TimeFormatOption;
  autoTimezone: boolean;
  timezone: string;
  weekStartsOn: WeekStartOption;
  numberFormat: NumberFormatOption;
}

export interface DashboardCustomizationPreferences {
  showStats: boolean;
  showCharts: boolean;
  showQueue: boolean;
  showLowStock: boolean;
  showActivity: boolean;
  defaultView: "summary" | "today";
  widgetOrder: DashboardWidgetKey[];
}

export interface TableDisplayPreferences {
  rowsPerPage: RowsPerPageOption;
  rowHeight: TableRowHeightOption;
  stickyHeader: boolean;
  defaultSortOrder: "asc" | "desc";
  showRowNumbers: boolean;
  compactColumns: boolean;
}

export interface SecurityPreferences {
  sessionTimeoutMinutes: 0 | 15 | 30 | 60 | 120;
  maskSensitiveContact: boolean;
}

export interface DataExportPreferences {
  defaultFormat: ExportFormatOption;
}

export interface UserPreferences {
  profile: ProfilePreferences;
  notifications: NotificationPreferences;
  appearance: AppearancePreferences;
  layout: LayoutPreferences;
  typography: TypographyPreferences;
  components: ComponentStylePreferences;
  background: BackgroundPreferences;
  accessibility: AccessibilityPreferences;
  regional: RegionalPreferences;
  dashboard: DashboardCustomizationPreferences;
  tables: TableDisplayPreferences;
  security: SecurityPreferences;
  exports: DataExportPreferences;
}

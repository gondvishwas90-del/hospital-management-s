export type SetupTabId =
  | "profile"
  | "departments"
  | "doctors"
  | "wards"
  | "clinical"
  | "numbering"
  | "users"
  | "appearance";

export type SetupTileId =
  | "departments"
  | "doctors"
  | "rx-templates"
  | "note-templates"
  | "wards-beds"
  | "lab-tests"
  | "medicines"
  | "suppliers"
  | "product-groups"
  | "product-categories"
  | "stores"
  | "hospital-services"
  | "service-prices"
  | "opd-charges"
  | "charge-heads"
  | "payment-methods"
  | "discount-rules"
  | "users"
  | "roles-permissions"
  | "hospital-settings"
  | "audit-log"
  | "backup-restore";

export type SetupSectionId =
  | "Clinical"
  | "Wards & Beds"
  | "Laboratory"
  | "Medical"
  | "Billing"
  | "Administration";

export interface SetupTileDef {
  id: SetupTileId;
  section: SetupSectionId;
  title: string;
  description: string;
}

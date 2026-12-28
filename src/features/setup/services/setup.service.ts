import type { SetupSectionId, SetupTileDef } from "../types/setup.types";

export const SETUP_SECTIONS: SetupSectionId[] = [
  "Clinical",
  "Wards & Beds",
  "Laboratory",
  "Medical",
  "Billing",
  "Administration",
];

export const SETUP_TILES: SetupTileDef[] = [
  // Clinical
  {
    id: "departments",
    section: "Clinical",
    title: "Departments",
    description: "Clinical departments used for doctor mapping and OPD assignment.",
  },
  {
    id: "doctors",
    section: "Clinical",
    title: "Doctors",
    description: "Doctor profiles, department mapping and consultation fees.",
  },
  {
    id: "rx-templates",
    section: "Clinical",
    title: "Prescription Templates",
    description: "Reusable medicine sets. Applied as an editable draft — never auto-final.",
  },
  {
    id: "note-templates",
    section: "Clinical",
    title: "Clinical Note Templates",
    description: "Specialty templates doctors apply to complaint, examination and advice.",
  },

  // Wards & Beds
  {
    id: "wards-beds",
    section: "Wards & Beds",
    title: "Wards & Beds",
    description: "Wards, rooms and beds, with the live bed board.",
  },

  // Laboratory
  {
    id: "lab-tests",
    section: "Laboratory",
    title: "Lab Tests",
    description: "Investigation catalogue with units, reference ranges and charges.",
  },

  // Medical
  {
    id: "medicines",
    section: "Medical",
    title: "Medicines",
    description: "Medicine master used by prescriptions and the pharmacy.",
  },
  {
    id: "suppliers",
    section: "Medical",
    title: "Suppliers",
    description: "Companies you buy medicines from. Used in purchase entry and supplier payments.",
  },
  {
    id: "product-groups",
    section: "Medical",
    title: "Product Groups",
    description: "Broad families of products, e.g. Medicines, Surgical & consumables, Linen.",
  },
  {
    id: "product-categories",
    section: "Medical",
    title: "Product Categories",
    description: "Finer classification, e.g. Tablet, Injection, Gloves, Dressing.",
  },
  {
    id: "stores",
    section: "Medical",
    title: "Stores",
    description: "Places that hold stock. Stores with counter sale on can make pharmacy bills.",
  },

  // Billing
  {
    id: "hospital-services",
    section: "Billing",
    title: "Hospital Services",
    description: "Billable services. Prices per ward / encounter come from Service Prices.",
  },
  {
    id: "service-prices",
    section: "Billing",
    title: "Service Prices",
    description: "Ward- and encounter-specific prices with an effective date.",
  },
  {
    id: "opd-charges",
    section: "Billing",
    title: "OPD Charges",
    description: "Consultation and OPD service charges.",
  },
  {
    id: "charge-heads",
    section: "Billing",
    title: "Charge Heads",
    description: "Billing heads for OPD, Lab, Pharmacy, IPD and other services.",
  },
  {
    id: "payment-methods",
    section: "Billing",
    title: "Payment Methods",
    description: "Accepted payment modes.",
  },
  {
    id: "discount-rules",
    section: "Billing",
    title: "Discount Rules",
    description: "Who may give discounts and up to what limit.",
  },

  // Administration
  {
    id: "users",
    section: "Administration",
    title: "Users",
    description: "A login for each staff member, with the right role.",
  },
  {
    id: "roles-permissions",
    section: "Administration",
    title: "Roles & Permissions",
    description: "What each role may see and do.",
  },
  {
    id: "hospital-settings",
    section: "Administration",
    title: "Hospital Settings",
    description: "Hospital details, print, numbering, appearance and more.",
  },
  {
    id: "audit-log",
    section: "Administration",
    title: "Audit Log",
    description: "Who did what and when, for every change.",
  },
  {
    id: "backup-restore",
    section: "Administration",
    title: "Backup & Restore",
    description: "Download a backup of all data or restore one.",
  },
];

export const ROLE_PERMISSION_MATRIX = [
  { role: "Super Admin", access: "Full system, billing, setup, audit & backups", maxDiscount: "100%" },
  { role: "Doctor", access: "OPD Queue, Consultation, Rx, IPD Rounds & Lab review", maxDiscount: "10%" },
  { role: "Reception", access: "Patient UHID, Appointments, OPD Token & Cash Desk", maxDiscount: "5%" },
  { role: "Nurse", access: "IPD Nursing Station, Vitals, MAR & Bed Transfers", maxDiscount: "0%" },
  { role: "Lab", access: "Sample Collect/Receive, Result Entry, Critical Log", maxDiscount: "5%" },
  { role: "Pharmacist", access: "Pharmacy POS, Rx Dispense, Purchase & Stock", maxDiscount: "15%" },
];

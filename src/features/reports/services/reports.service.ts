import type {
  HospitalReportCardDef,
  HospitalReportCategoryMeta,
} from "../types/reports.types";

export const REPORT_CATEGORIES: HospitalReportCategoryMeta[] = [
  { id: "patients-opd", label: "Patients & OPD", tone: "blue" },
  { id: "billing-collections", label: "Billing & collections", tone: "green" },
  { id: "sales-purchase", label: "Sales & purchase", tone: "green" },
  { id: "parties", label: "Parties", tone: "purple" },
  { id: "cash-bank", label: "Cash & bank", tone: "green" },
  { id: "ipd-beds", label: "IPD & beds", tone: "amber" },
  { id: "laboratory", label: "Laboratory", tone: "purple" },
  { id: "pharmacy-stock", label: "Pharmacy & stock", tone: "green" },
  { id: "pharmacy-registers", label: "Pharmacy registers", tone: "amber" },
  { id: "inventory", label: "Inventory", tone: "blue" },
  { id: "gst", label: "GST", tone: "slate" },
  { id: "accounts-gst", label: "Accounts & GST", tone: "slate" },
  { id: "administration", label: "Administration", tone: "rose" },
  { id: "charts-trends", label: "Charts & trends", tone: "blue" },
];

const r = (
  id: string,
  categoryId: HospitalReportCardDef["categoryId"],
  categoryLabel: string,
  title: string,
  description: string,
  modeTag: HospitalReportCardDef["modeTag"] = "By date"
): HospitalReportCardDef => ({
  id,
  categoryId,
  categoryLabel,
  modeTag,
  title,
  description,
});

export const ALL_HOSPITAL_REPORTS: HospitalReportCardDef[] = [
  // Patients & OPD (9)
  r("pt-reg", "patients-opd", "Patients & OPD", "Patient registrations", "New UHIDs created in the period."),
  r("opd-reg", "patients-opd", "Patients & OPD", "OPD visit register", "Every OPD encounter with doctor, status and fee."),
  r("doc-opd", "patients-opd", "Patients & OPD", "Doctor-wise OPD summary", "Consultations, new vs follow-up, and fees per doctor."),
  r("dept-opd", "patients-opd", "Patients & OPD", "Department-wise OPD summary", "Visit load and fees per department."),
  r("appts-reg", "patients-opd", "Patients & OPD", "Appointments register", "Booked, checked-in, cancelled and no-show appointments."),
  r("noshows", "patients-opd", "Patients & OPD", "No-shows & cancellations", "Appointments that were missed or cancelled."),
  r("followups", "patients-opd", "Patients & OPD", "Follow-ups due (next 30 days)", "Patients asked to return, with no later visit or booking yet.", "As of now"),
  r("morbidity", "patients-opd", "Patients & OPD", "Diagnosis-wise cases (morbidity)", "How often each diagnosis was recorded in completed consultations."),
  r("rx-reg", "patients-opd", "Patients & OPD", "Prescription register", "Prescriptions sent to the pharmacy and their dispensing status."),

  // Billing & collections (11)
  r("bill-reg", "billing-collections", "Billing & collections", "Bill register", "All bills and OPD fees with gross, discount, net, paid and due."),
  r("daily-coll", "billing-collections", "Billing & collections", "Daily collection (receipt register)", "Every receipt, advance and refund with mode and cashier."),
  r("mode-coll", "billing-collections", "Billing & collections", "Payment-mode-wise collection", "Receipts and refunds by Cash, UPI, Card, Cheque…"),
  r("cashier-coll", "billing-collections", "Billing & collections", "Cashier-wise collection", "What each cashier collected, split cash / non-cash, with refunds."),
  r("service-bill", "billing-collections", "Billing & collections", "Service-wise billing", "Quantity and amount billed per service, test, medicine or charge."),
  r("dept-bill", "billing-collections", "Billing & collections", "Department / source-wise billing", "OPD, Lab, Pharmacy, IPD and Other: billed, discounted, collected."),
  r("discount-rep", "billing-collections", "Billing & collections", "Discount report", "Every discount or reduced fee with its reason and who gave it."),
  r("refund-rep", "billing-collections", "Billing & collections", "Refund report", "Money paid back, against which bill, and why."),
  r("ageing", "billing-collections", "Billing & collections", "Outstanding & ageing", "Unpaid balances today, by age: 0–30, 31–60, 61–90, over 90 days.", "As of now"),
  r("ipd-adv", "billing-collections", "Billing & collections", "IPD advance ledger", "Advance deposits taken against admissions."),
  r("day-close", "billing-collections", "Billing & collections", "Cashier day-close report", "Expected vs counted cash at each counter close."),

  // Sales & purchase (3)
  r("sales-reg", "sales-purchase", "Sales & purchase", "Sales register", "Every bill with taxable value, GST, discount, net, paid and due."),
  r("sale-ret", "sales-purchase", "Sales & purchase", "Sale return register", "Credit notes: what came back, against which bill, and why."),
  r("pur-ret", "sales-purchase", "Sales & purchase", "Purchase return register", "Debit notes: goods sent back to suppliers."),

  // Parties (2)
  r("cust-bal", "parties", "Parties", "Customer (patient) balances", "What each patient owes (receivable) or what we hold for them (advance), as of the end date.", "As of now"),
  r("sup-bal", "parties", "Parties", "Supplier balances", "What we owe each supplier (opening, purchases, returns and payments).", "As of now"),

  // Cash & bank (2)
  r("cash-book", "cash-bank", "Cash & bank", "Cash book", "Cash received and paid, with running balance."),
  r("bank-book", "cash-bank", "Cash & bank", "Bank book", "Money in and out of the bank accounts (UPI, card, cheque, transfers), with running balance."),

  // IPD & beds (3)
  r("adm-reg", "ipd-beds", "IPD & beds", "Admission register", "Admissions in the period with ward, doctor and length of stay."),
  r("dis-reg", "ipd-beds", "IPD & beds", "Discharge register", "Patients discharged in the period, with final bill."),
  r("bed-occ", "ipd-beds", "IPD & beds", "Bed occupancy by ward", "Beds occupied, available and under maintenance right now.", "As of now"),

  // Laboratory (20)
  r("lab-reg", "laboratory", "Laboratory", "Lab test register", "Each test ordered with sample, result and flag."),
  r("lab-test-sum", "laboratory", "Laboratory", "Test-wise lab summary", "Orders, completed reports, abnormal results and revenue per test."),
  r("lab-tat", "laboratory", "Laboratory", "Lab turnaround time", "Hours from order to sample and to verified report."),
  r("tat-by-test", "laboratory", "Laboratory", "TAT by test", "Per test: reports, average turnaround, % within target and the average minutes of each stage."),
  r("crit-val", "laboratory", "Laboratory", "Critical value register", "Each critical result: value, patient, whom the lab informed and when, who acknowledged."),
  r("lab-workload", "laboratory", "Laboratory", "Lab workload", "Per day: tests ordered by priority, samples collected, received and rejected, reports verified."),
  r("lab-reject", "laboratory", "Laboratory", "Rejected samples", "Samples rejected at receiving: reason, who rejected, and the new sample that replaced it."),
  r("lab-bills", "laboratory", "Laboratory", "Lab counter bills & collection", "Bills made at the lab counter (LB): referrer, gross, discount, net, paid and due."),
  r("lab-pkgs", "laboratory", "Laboratory", "Package sales", "Each lab package: times sold, revenue, the tests' value one by one and the saving given."),
  r("lab-outsource", "laboratory", "Laboratory", "Outsourced tests & margin", "Tests sent to external labs: manifest, lab, charge, cost and margin."),
  r("lab-ext-stmt", "laboratory", "Laboratory", "External lab statement", "Per external lab and month: tests sent, cost, booked and payable."),
  r("lab-referral", "laboratory", "Laboratory", "Referral report", "Per referrer (referral doctor, hospital doctor or self): patients, bills, tests and business."),
  r("lab-ref-comm", "laboratory", "Laboratory", "Referral commission statement", "Per month and referral doctor: bills, business, commission, paid and due."),
  r("lab-mom", "laboratory", "Laboratory", "Month-over-month tests", "Tests per month for each test, revenue and change from the month before."),
  r("lab-machine", "laboratory", "Laboratory", "Machine workload", "Tests run on each machine, reported, revenue and QC runs."),
  r("lab-delivery", "laboratory", "Laboratory", "Report delivery register", "Every report given out: when, to whom, how (print, WhatsApp, email, handed over)."),
  r("lab-antibiogram", "laboratory", "Laboratory", "Antibiogram", "Per organism and antibiotic over verified cultures: isolates tested and % sensitive."),
  r("lab-histo", "laboratory", "Laboratory", "Histopathology block / slide register", "Every histopathology and cytology case: HP number, specimen, blocks, slides and diagnosis."),
  r("lab-qc", "laboratory", "Laboratory", "QC log", "Every quality control run: material, lot, value, z-score, Westgard rules."),
  r("lab-home", "laboratory", "Laboratory", "Home collection register", "Home visits by date: patient, address, tests, phlebotomist, status and payment."),

  // Pharmacy & stock (10)
  r("ph-sales", "pharmacy-stock", "Pharmacy & stock", "Pharmacy sales register", "Pharmacy bills: customer, doctor, store, MRP, discount, returns, net, paid, due."),
  r("ph-item-margin", "pharmacy-stock", "Pharmacy & stock", "Item-wise margin", "Packs sold, sales without GST, cost of batches sold and margin per product."),
  r("ph-bill-margin", "pharmacy-stock", "Pharmacy & stock", "Bill-wise margin", "Sales without GST, cost and margin of every pharmacy bill."),
  r("ph-med-sales", "pharmacy-stock", "Pharmacy & stock", "Medicine-wise sales", "Units and value sold per medicine (returns deducted)."),
  r("ph-stock-val", "pharmacy-stock", "Pharmacy & stock", "Stock valuation", "Stock per product and store: packs, loose units, value at cost and at MRP.", "As of now"),
  r("ph-expiry", "pharmacy-stock", "Pharmacy & stock", "Near-expiry & expired stock", "Batches expired or expiring within the near-expiry days set at the counter.", "As of now"),
  r("ph-low-stock", "pharmacy-stock", "Pharmacy & stock", "Low stock / reorder list", "Medicines at or below their reorder level.", "As of now"),
  r("ph-purchase", "pharmacy-stock", "Pharmacy & stock", "Purchase register", "Supplier invoices with PO, store, taxable value, GST, net and payment mode."),
  r("ph-sup-pur", "pharmacy-stock", "Pharmacy & stock", "Supplier-wise purchases", "Invoices and value per supplier, and what is still payable."),
  r("ph-movement", "pharmacy-stock", "Pharmacy & stock", "Stock movement", "Every purchase, sale, return, IPD issue and adjustment."),

  // Pharmacy registers (6)
  r("ph-h1", "pharmacy-registers", "Pharmacy registers", "Schedule H1 register", "Every Schedule H1 / X medicine sold at the counter or issued to IPD."),
  r("ph-doc-sales", "pharmacy-registers", "Pharmacy registers", "Doctor-wise pharmacy sales", "Bills and value per prescribing doctor (from the bill or its prescription)."),
  r("ph-ipd-issue", "pharmacy-registers", "Pharmacy registers", "IPD issue register", "Medicines issued to admitted patients against indents; returns as negative."),
  r("ph-fsn", "pharmacy-registers", "Pharmacy registers", "Fast, slow and non-moving items", "Packs moved in the period (sales, dispensing, IPD issues), stock and days of cover."),
  r("ph-po-status", "pharmacy-registers", "Pharmacy registers", "Purchase order status", "Orders with what was ordered, received and is still pending."),
  r("ph-shortbook", "pharmacy-registers", "Pharmacy registers", "Short book", "What to order now: low stock, items asked for but not stocked, added by hand.", "As of now"),

  // Inventory (2)
  r("inv-store", "inventory", "Inventory", "Stock by store", "Units and value at cost of every product in each store.", "As of now"),
  r("inv-xfer", "inventory", "Inventory", "Stock transfer register", "Stock moved between stores."),

  // GST (7)
  r("gst-1", "gst", "GST", "GSTR-1: outward supplies by rate", "Taxable sales and CGST / SGST per GST rate, returns deducted (B2C)."),
  r("gst-hsn", "gst", "GST", "HSN / SAC summary of sales", "Quantity, taxable value and tax per HSN code (SAC 9993 for health-care services)."),
  r("gst-3b", "gst", "GST", "GSTR-3B summary", "Outward taxable and exempt supplies, eligible input tax credit and net GST payable."),
  r("gst-exempt", "gst", "GST", "Non-GST / exempt sales", "Sales at 0% GST (consultation, health-care services) by source."),
  r("gst-ph-sale", "gst", "GST", "Pharmacy GST summary (sales)", "Pharmacy sales by GST rate: taxable value, CGST and SGST, less sale returns."),
  r("gst-pur-itc", "gst", "GST", "Purchase GST (input) summary", "Input GST on purchases by rate, less purchase returns, and net payable."),
  r("gst-ph-hsn", "gst", "GST", "HSN summary (pharmacy sales)", "Quantity, taxable value and tax per HSN code and rate on pharmacy bills."),

  // Accounts & GST (7)
  r("acc-exp", "accounts-gst", "Accounts & GST", "Expense register", "Expense vouchers by head."),
  r("acc-daybook", "accounts-gst", "Accounts & GST", "Day book (journal)", "Every posting line with debit and credit."),
  r("acc-tb", "accounts-gst", "Accounts & GST", "Trial balance", "Balances of every account as of the end date."),
  r("acc-pl", "accounts-gst", "Accounts & GST", "Profit & loss", "Income less expenses for the period, including the cost of what was sold."),
  r("acc-gst", "accounts-gst", "Accounts & GST", "GST summary", "Output GST on bills and input GST on purchases, by rate."),
  r("acc-grp", "accounts-gst", "Accounts & GST", "Group summary", "Closing balance of every account group as of the end date.", "As of now"),
  r("acc-ledger", "accounts-gst", "Accounts & GST", "Ledger list with balances", "Every ledger with its group, opening and closing balance.", "As of now"),

  // Administration (2)
  r("adm-audit", "administration", "Administration", "Audit log", "Who did what, when (logins, edits, billing actions)."),
  r("adm-user", "administration", "Administration", "User activity summary", "Logins, failed logins and actions per user."),

  // Charts & trends (1)
  r("charts-all", "charts-trends", "Charts & trends", "Charts & trends", "Registrations, OPD, collections and stock as charts.", "Charts"),
];

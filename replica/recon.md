# Recon map: HMS (Web - Next.js Clone of Sane Hospital Dashboard)

Scope: Complete Dashboard (Summary + Today board), App Shell (Sidebar, Header, Ctrl+K Search, Help/Language, Status Bell, User Menu), and 9 Module Routes
For: HMS (Hospital Management System)
Date: 2026-12-24

## Sources

| # | source | URL / Ref | notes |
| --- | --- | --- | --- |
| 1 | Live Web App Target | https://sanehospital-f7685.web.app/ | Reference target (live scan gated by browser permission timeout) |
| 2 | Dashboard Screenshots (8 images) | User uploaded screenshots | Covers Shell, Summary Dashboard, Charts, Doctor Queue, Audit Timeline, Low-stock Alerts, Help/Marathi Menu, Status Bell (67), User Menu |

## Core loop

Staff monitor daily hospital operations (registrations, OPD doctor queues, IPD bed occupancy across wards, lab verification bottlenecks, pharmacy dispensing & low-stock alerts, and daily fee collections) from a unified command dashboard and drill into the respective department modules.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Dashboard - Summary | `/` | Real-time hospital KPIs, charts, doctor queue, audit log, low-stock alerts | Sidebar, Topbar, Hero Banner, Setup Card, 8 KPI Cards, 7-day Chart, IPD Donut, Queue Table, Activity Timeline, Low-stock Card | filled, interactive popovers, tour, bilingual |
| S02 | Dashboard - Today board | `/` (tab) | Actionable today view for OPD, IPD rounds/vitals, Lab samples, Pharmacy Rx | Tab switcher, operational queues | filled |
| S03 | Reception | `/reception` | Patient UHID registration and appointment check-in | Module shell (planned full module) | stub |
| S04 | Doctor | `/doctor` | OPD consultation queue, Rx & lab ordering | Module shell (planned full module) | stub |
| S05 | IPD | `/ipd` | Ward/bed management, nurse assignment, vitals, rounds | Module shell (planned full module) | stub |
| S06 | Billing & Accounts | `/billing` | Fee receipts, payment modes, collections | Module shell (planned full module) | stub |
| S07 | Medical / Pharmacy | `/pharmacy` | Rx dispensing and medicine stock/reorder alerts | Module shell (planned full module) | stub |
| S08 | Laboratory | `/laboratory` | Sample receiving, result entry, critical approvals | Module shell (planned full module) | stub |
| S09 | Reports | `/reports` | Operational, financial, and audit reports | Module shell (planned full module) | stub |
| S10 | Setup | `/setup` | 12-step hospital master setup and configuration | Module shell (planned full module) | stub |

## Size

Screens 10 (S01 & S02 built first), flows 8, entities 10. Hard parts: bilingual i18n (English + Marathi), role-based auth & audit log, real-time cross-module status counters. Size: M.

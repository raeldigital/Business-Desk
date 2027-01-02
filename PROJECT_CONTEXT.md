# PROJECT_CONTEXT.md — Business Desk (by The Refinery)

> **Living Architecture & Product Context** (Auto-maintained as the project evolves)  
> **Project Name:** **Business Desk** *(working name, built for The Refinery Transformation)*  
> **Recommended GitHub Repo Name:** `refinery-business-desk` *(or `business-desk`)*  
> **Source Specification:** *Business Desk: developer blueprint (4-page spec)* + *The Refinery Transformation Brand Identity*

---

## 1. Product Vision & Multi-Tenant Architecture

**Business Desk** is one lightweight, mobile-first web platform that **any business in any industry** can use to track its work, operations, progress, sales, money, and daily responsibilities — while giving **The Refinery** Platform Admin oversight and optional owner-granted consultant access.

### Three Access Levels (Enforced Server-Side via Supabase RLS)
1. **Platform Admin (*The Refinery*)**: Manages all businesses, subscriptions, industry templates, and capacity-building learning content.
2. **Private Business Space (Tenant)**: Strictly isolated per business — one business can **never** see another business's data. An outside consultant sees a business **only while the owner explicitly grants access**.
3. **Staff & Custom Roles**: Owners can rename or create custom roles and assign **multiple roles** to one person. **One person can belong to several businesses with a single login.** Staff see money totals **only if the owner allows it**.

---

## 2. Brand Identity (The Refinery — Transformation)

- **Official Crest Logo:** `public/brand/logo.jpg`
- **Brand Tokens (`src/config/brand.ts` & `src/app/globals.css`):**
  - **Midnight Navy:** `#1E2235` (Deep `#131624`)
  - **Refinery Flame Gold:** `#C59B47` (Highlight `#DCBA6A`)
  - **Warm Bronze:** `#5A3E28`
  - **Alabaster Canvas:** `#F7F8FA` / `#FFFFFF`
  - **Status Colors:** Green (`#059669`, $\ge 90\%$ Sales Health / On Track) · Amber (`#D97706`, $60\text{–}89\%$ / Due Soon / At Risk) · Red (`#DC2626`, $< 60\%$ / Missed / Off Track)

---

## 3. Onboarding, Invites & Roles

### Business Joins (4-Step Onboarding)
1. Owner enters **name**, **phone or email**, and **business name**.
2. Owner verifies via **one-time code (OTP)** and sets a password.
3. Owner picks an **industry** (`General`, `Fashion`, `Restaurant`, `Salon`), **currency**, and **monthly sales target**.
4. System auto-loads that industry's **roles, configurable workflow stages, and sample tasks**.

### Worker Joins & Offboarding
1. Owner or Manager enters worker's **name**, **phone or email**, and **role(s)**.
2. Worker receives an **invite link**, verifies, and sets a password.
3. Worker logs in on the **exact same login page** and lands directly on their role dashboard.
4. **Removing a worker** revokes access immediately, keeps all historical records intact, and prompts a manager to reassign their open tasks.

### Standard Role Dashboards (Customizable by Owner)
| Role | Home Screen | Core Actions |
| :--- | :--- | :--- |
| **Owner / CEO** | Goal progress, Sales Health, money, late work, flags, team check-ins, own tasks | Set goals, delegate, invite/remove staff, toggle staff money visibility, grant/revoke consultant access |
| **Manager** | Team tasks, projects, reports, flags | Assign, reschedule (with required reason), approve work |
| **Sales / Front Desk** | Leads, customers, orders, balances | Record orders & payments, follow up leads |
| **Stock / Purchasing** | Purchase list, stock levels, low-stock reorder alerts | Record purchases & receipts |
| **Production / Service** | Work queue & due dates | Start, finish, report problems |
| **Creative / Social Media** | Content tasks & deadlines | Submit work for approval |
| **Platform Admin** | Businesses & subscriptions | Manage accounts, industry templates, learning content |

---

## 4. Core Features & Business Logic Rules

### A. Goals, Phases, Projects & Tasks
- Periodic Goal (e.g., 90 days) → **Phases** → **Projects** (`on_track`, `at_risk`, `off_track`) → **Tasks**.
- Every task has: **1 Owner**, **1 Deadline**, optional **Repeat Setting** (daily/weekly/monthly with attached **step-by-step SOP guide**), and **Proof of Completion** (note/photo/link).

### B. Daily Closing Check-In
- At closing time, every user answers 3 prompts:
  1. *Did you fulfil your responsibilities?*
  2. *Did you meet today's goal?*
  3. *What blocked you?*
- System compares their self-report against their actual completed vs. open tasks for that day.
- Owner dashboard shows **who checked in, who met today's goal, and who did not**.

### C. Escalation Flags & Notifications
| Event | Result |
| :--- | :--- |
| **Task due in 2 hours** | Reminder to assignee |
| **Deadline or check-in missed** | Flag + notification; linked project marked **At Risk** |
| **Missed for 2 days** | **Manager** notified |
| **Three misses in a week** | **Owner** notified |

- Delivery channels: **In-app push**, then **WhatsApp**, SMS, or **Email** (Resend Free Tier on custom domain).
- **Clearing a Flag:** Clears only when work is completed OR when a manager **reschedules it with a logged reason**.

### D. Customers, Sales, Expenses & Money
- Tracks: **Leads**, **Customer History**, **Follow-ups**, **Orders & Payments** (including part-payments/balances), **Expenses**, **Debts**, **Cash at Hand**, and **Profit**.
- **Exact Sales Health Formula:**
  $$\text{Sales Health} = \frac{\text{Money Collected}}{\text{Monthly Target} \times \text{Share of Month Gone}}$$
  - **Green:** $\ge 90\%$ · **Amber:** $60\%\text{–}89\%$ · **Red:** $< 60\%$
- **Visibility Rule:** Staff see money totals **only if the owner enables it**.

### E. Configurable Single Workflow Engine (Industry Templates)
Built as **one configurable workflow engine** (stages, roles, fields stored as data — never separate apps per industry):
- **General:** `Lead → Order → Work → Delivery → Payment`
- **Fashion:** `Order → Materials → Sewing → Ready → Delivered`
- **Restaurant:** `Order → Kitchen → Served or Sent → Paid`
- **Salon:** `Booking → Service → Payment → Rebooking`
- Includes **Stock & Reorder Levels** + full **Audit History** for changes to orders, payments, stock, and deadlines.

### F. Weekly Review, Meetings & Capacity Building
- **Weekly Review (V2):** 1-page summary covering sales, cash, tasks, and team check-ins, with an overall **Health Score** and **three things to fix next week**.
- **Meetings (V3):** Upload audio or notes → AI drafts action points with owners & dates → human approves before creating tasks.
- **Capacity Building (V3):** Weekly videos/reading for industry skill, leadership, and sales + AI improvement suggestions driven by self-checks, tasks, and sales.

---

## 5. Data Entities & Compliance Requirements

- **Core Entities (17):** `business`, `user`, `membership`, `role`, `goal`, `project`, `task`, `check_in`, `flag`, `order`, `stock_item`, `purchase`, `customer`, `payment`, `expense`, `meeting`, `lesson` (+ `audit_log` for orders, payments, stock, deadlines, and flag reschedule reasons).
- **Performance:** Mobile-first & **weak-internet friendly** (minimal JS bundle, optimistic UI, concise payloads).
- **Privacy & Legal:** Personal data handling compliant with the **Nigeria Data Protection Act (NDPA) 2023** (explicit consent, strict server-side multi-tenant isolation, auditability, user access/export/deletion paths).
- **Zero-Cost Hosting Stack (\$0/mo):** Next.js App Router on Vercel Hobby + Supabase Free Tier (Auth, Postgres RLS, Storage) + Resend Free Tier (3,000 emails/mo on `businessconsult@refinery.sbs`).
- **Live Subdomain & Email:** `https://businessconsult.refinery.sbs` · `businessconsult@refinery.sbs`.

---

## 6. Official Build Order & Current Migration Status

### Current Repository Status
- **100% Production-Wired (Zero `localStorage`, Zero Demo Seed Data):** Business Desk V1 + V2 + V3 run directly on live **Supabase Auth + Postgres RLS** (`src/lib/supabase/db.ts`) and **Groq Free Tier AI** (`llama-3.3-70b-versatile`).
- **Modular & Easy to Upgrade:**
  - `src/config/navigation.ts` — Single array controlling all workspace tabs & future tier gates.
  - `src/lib/industry-templates.ts` — Add a new industry (e.g., Clinic, Logistics, Retail) by adding 1 object entry.
  - `src/lib/supabase/db.ts` — Centralized typed Postgres mappers & parallel snapshot loader.
  - `src/lib/business-health.ts` — Pure, testable functions for Sales Health % & 4-tier Escalation Flags.
- **Launch-Hardened Extras:**
  - `supabase/seed.sql` — Starter `public.lessons` seed aligned with `0002_business_desk_v1.sql`.
  - `src/app/workspace/page.tsx` — Post-email-confirmation onboarding fallback if a signed-in user has 0 businesses.
  - `src/app/reset-password/page.tsx` + `"Forgot password?"` flow on `/login`.
  - `public/manifest.json` — Installable phone-first PWA manifest.
  - `src/app/privacy/page.tsx` — NDPA 2023 privacy & data protection notice.
  - Global dismissible error banner in `DeskShell` for weak-internet/RLS errors.

### Phased Build Order (from Blueprint Page 4)
1. **Version 1 (Core MVP) — Complete:**
   - [x] Business 4-step sign-up (industry, currency, monthly sales target, auto-loaded roles/workflow/sample tasks) + OTP/password & NDPA 2023 consent flow
   - [x] Worker invite links/codes, multi-business single login, instant removal with open-task reassignment
   - [x] Customizable roles (rename/create/multi-role) + Owner/Manager/Staff/Platform Admin/Consultant dashboards
   - [x] Tasks with 1 owner, deadline, repeat setting, SOP guide, approval flow, and proof of completion
   - [x] **Daily Closing Check-In** (3 questions compared against actual tasks)
   - [x] **Escalation Flag Engine** (2h reminder, missed deadline/check-in, 2-day manager escalation, 3-in-week owner escalation, reschedule-with-reason to clear)
   - [x] Manual **Sales/Orders, Payments, Expenses, Debts, Cash at Hand & Profit** + exact **Sales Health %** formula + Owner toggle for staff money visibility & consultant access
   - [x] Full multi-tenant Supabase SQL migration (`0002_business_desk_v1.sql`) with server-side RLS
2. **Version 2 (Operations & Growth) — Complete:**
   - [x] Goals & Projects (`on_track` / `at_risk` / `off_track`)
   - [x] Configurable Industry Workflow Engine (`General`, `Fashion`, `Restaurant`, `Salon`)
   - [x] Stock & Purchasing UI with low-stock reorder alerts & auto-expense logging
   - [x] Customer Directory, order balances & 1-tap WhatsApp follow-ups
   - [x] 1-Page **Weekly Review** (overall health score, 3 things to fix, Print/PDF export, WhatsApp flag alerts)
3. **Version 3 (AI & Scale) — Complete:**
   - [x] Meeting notes/transcript → **Groq Free Tier AI** action drafting with human approval before creating tasks
   - [x] Capacity Building Learning Library + **Groq AI** coaching suggestions from check-ins/flags/sales
   - [x] Platform Admin businesses, subscription tiers & lesson publishing panel
4. **Go-Live User Tasks:**
   - [ ] Create Supabase project, run `supabase/migrations/0002_business_desk_v1.sql`, add keys to Vercel/`.env.local`
   - [ ] Create free Groq API key (`GROQ_API_KEY`) for live AI meeting drafting & coaching
   - [ ] Connect GitHub repo to Vercel Free Hobby Tier + point custom domain & Resend SMTP

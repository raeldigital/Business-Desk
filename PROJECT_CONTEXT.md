# PROJECT_CONTEXT.md — The Refinery Work System

> **Living Architecture & Product Context** (Auto-maintained as the project evolves)  
> **Last Updated:** Phase 1–3 Complete (Core Engine + Business Owner BMS + Sales/Payments & CEO Health)  
> **Prepared for:** Abiola Samuel Omolayo, Founder & CEO, The Refinery  
> **Product:** *The Refinery Work System* — Internal operations engine + post-consultation Business Management System for consulted businesses.

---

## 1. Vision & Core Operating Principles

1. **Dual-Purpose Platform:** Runs **The Refinery's** internal consulting & creative execution operations, and at the end of every consultation becomes the daily **Business Management System** of the consulted client business.
2. **Chain of Execution:** `Consultation (Date/Time/Venue + Overview + Plan)` → `Periodic Goal (e.g. 5x Revenue in 90 Days)` → `Projects (Target, Action, or Hybrid)` → `Tasks`.
3. **One Task, One Owner, One Deadline:** Nothing is assigned to "the team" in general. Every task has strictly one owner (a Refinery staff member OR the Business Owner) and a required deadline.
4. **Automatic Red-Flag Risk Escalation:** Missed task deadline → Task turns **Overdue** (with owner + days late) → Parent **Project** turns **At Risk** → Parent **Goal** turns **At Risk**, surfacing alerts to Task Owner, Execution Coach, Senior Coach/CEO, and Business Owner.
5. **Multi-Role Single Login:** Tasks attach to a person, and multiple roles attach to one person (e.g., Founder Abiola holds `CEO` + `Sales Team Lead` + `CKO`). Includes both a **Combined "My Day"** and single-role focus pills in the top header.
6. **Landing Page + Automatic App Entry:** Visitors opening `/` see the executive Landing Page; once signed in, persistent session routing automatically takes returning users straight into `/workspace` (`/?public=1` previews the public site anytime).
7. **Strict Client Privacy:** Row-Level Security (and store isolation) guarantees a Business Owner never sees another client business's data or private coach notes.

---

## 2. Brand Identity (Extracted from Official Logo)

- **Brand Name:** THE REFINERY — TRANSFORMATION (*The Refinery Work System*)
- **Official Crest Logo:** `public/brand/logo.jpg`
- **Brand Tokens (`src/config/brand.ts` & `src/app/globals.css`):**
  - **Refinery Midnight Navy:** `#1E2235` (Deep Sidebar `#131624`)
  - **Refinery Flame Gold:** `#C59B47` (Highlight `#DCBA6A`)
  - **Warm Bronze:** `#5A3E28`
  - **Alabaster Surface:** `#F7F8FA` / `#FFFFFF`
  - **Escalation Flags:** Red Flag `#DC2626` · Amber Warning `#D97706` · Delivered/Healthy `#059669`

---

## 3. Codebase & Directory Map

```text
refinarybusinessconsult/
├── PROJECT_CONTEXT.md                         # Auto-updated living context file
├── .agent/rules/maintain-context.md           # Rule enforcing automatic context updates
├── .env.example                               # Supabase + Resend free-tier env template
├── public/brand/logo.jpg                      # Official The Refinery Transformation crest
├── supabase/
│   ├── migrations/0001_refinery_work_system.sql # Full Postgres schema, FK indexes, RLS, triggers
│   └── seed.sql                               # Starter internal 'The Refinery' organization seed
└── src/
    ├── config/brand.ts                        # Brand tokens, currencies, specialties, role labels
    ├── types/refinery.ts                      # Complete TypeScript domain types
    ├── lib/
    │   ├── escalation.ts                      # Task/Project/Goal Red-Flag & installment balance engine
    │   ├── seed-data.ts                       # Realistic worked dataset (5x Revenue example + 5 roles)
    │   ├── utils.ts                           # Tailwind class merging helper
    │   └── supabase/                          # Browser & Server @supabase/ssr clients
    ├── context/RefineryStore.tsx              # Unified reactive store, session persistence & audit logs
    ├── components/
    │   ├── brand/RefineryLogo.tsx             # Reusable crest + wordmark component
    │   └── workspace/
    │       ├── WorkspaceShell.tsx             # Desktop sidebar, mobile nav, multi-role & client switchers
    │       ├── DashboardOverview.tsx          # Role Command Center, My Day, Refinery Delivery Schedule
    │       ├── ConsultationsView.tsx          # Consultation Overview & Execution Plan hand-off builder
    │       ├── ExecutionEngineView.tsx        # Goals -> Target/Action Projects -> 1-Owner Tasks & Red Flags
    │       ├── SalesHealthView.tsx            # Fast mobile sale logger, installments & unclosed leads
    │       └── SystemSettingsView.tsx         # CEO governance toggles (PDF Section 16 Open Decisions)
    └── app/
        ├── page.tsx                           # Public Landing Page + Automatic /workspace session entry
        ├── login/page.tsx                     # Sign In + New Business Owner Account Registration
        └── workspace/page.tsx                 # Authenticated Multi-Role Work System
```

---

## 4. Built-In Handling of PDF Section 16 "Open Decisions"

All 7 Open Decisions from Draft v1 of the roadmap are supported and configurable in **System Rules & Config** (`/workspace` → Settings):
1. **Owner tasks + Team tasks:** Unified under each Project so Red-Flag escalation works automatically, with distinct `Owner Action` vs. `Refinery Team` badges and a dedicated **Refinery Team Delivery Schedule** card for Business Owners.
2. **Red-Flag timing:** Configurable grace window (`Immediate 0h`, `12h`, `24h`, `48h`) + early Amber warning stage (`12h`, `24h`, `48h`).
3. **Senior Coach approval gate:** Toggleable `Require Senior Coach Approval Before Publishing Projects`.
4. **Coach visibility into client sales & daily schedule:** Toggleable `Allow Execution Coaches to See Client Sales Logs`; personal *My Day* items support an owner-only `Private` checkbox.
5. **Sale Made vs. Payment Received:** Built-in (`sale_amount`, `amount_paid`, auto-calculated `balance_due` + 1-click installment receipt collection).
6. **Multi-Role switcher behavior:** Top header pill bar supports `All My Roles` (combined with role badges) AND 1-click single-role focus (`CEO`, `Sales Lead`, `CKO`).
7. **Multi-tenant readiness:** Every record is strictly scoped by `organization_id` from day one.

---

## 5. Completed Milestones & Next Steps

- [x] Next.js 16 + TypeScript + Tailwind CSS v4 + Supabase SSR scaffold
- [x] Official Refinery crest logo & Midnight Navy / Flame Gold design system
- [x] Complete Supabase Postgres migration (`0001_refinery_work_system.sql`) with strict RLS, FK indexes, generated balance columns, Red-Flag escalation triggers, and Task Activity Audit Log triggers
- [x] Public Landing Page (`/`) + Automatic Dashboard Redirect + Sign In / New Business Account creation (`/login`)
- [x] Phase 1 Core Engine: Consultations, Overviews, Execution Plans, Periodic Goals, Target/Action/Hybrid Projects, 1-Owner/1-Deadline Tasks, Red-Flag Escalation, WhatsApp 1-tap nudges & Audit History
- [x] Phase 2 Business Owner Mobile-First Experience: *My Day* 3-second task input, Owner Actions, Refinery Team Delivery Schedule, Upcoming Consultation card, Project Reminders & 1-click Print/PDF report export
- [x] Phase 3 Sales, Payments & CEO Business Health: Sale Made vs. Payment Received, installment balances, Unclosed Leads alerts, Sales Team responsibilities, and CEO Client Account Inspector
- [ ] **Next (When Ready):** Connect GitHub remote URL, paste live Supabase URL & Publishable Key into `.env.local`, run `0001_refinery_work_system.sql` in Supabase SQL Editor, and deploy to Vercel Free Tier + custom domain.

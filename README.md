# Business Desk

> **By The Refinery** — Multi-tenant business operations, accountability, sales health, and daily management platform for any business in any industry.

See **[PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)** for the full developer blueprint, exact formulas, role dashboards, escalation rules, data entities, and V1 → V2 → V3 build order.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Current State

- Next.js 16 (App Router, TypeScript) + Tailwind CSS v4 + Supabase SSR scaffold is in place with The Refinery brand identity (`public/brand/logo.jpg`).
- **Next step:** Refactor and implement **Business Desk Version 1** following the roadmap in `PROJECT_CONTEXT.md` (4-step business onboarding, worker invites, daily closing check-ins, escalation flags, Sales Health formula, expenses/cash/profit, and Supabase RLS).

## Connecting Live Supabase & Custom Domain

1. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
2. Run the SQL migration in `supabase/migrations/` inside your Supabase SQL Editor.
3. Import this repo into **Vercel (Free Hobby Tier)** and attach your custom domain.

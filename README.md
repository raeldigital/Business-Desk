# The Refinery Work System

Organizational work system and post-consultation business management platform built for **The Refinery** (*Transformation*) and the businesses it consults.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`:
- **Public Landing Page (`/`)**: Displays The Refinery Work System overview and instant role preview cards. Once signed in, visiting `/` automatically takes you straight into `/workspace` (use `/?public=1` to view the public landing page while signed in).
- **Sign In / Create Business Account (`/login`)**: Create an isolated Business Owner account or test any of the 5 seeded roles (including Founder multi-role `CEO + Sales Lead + CKO`).
- **Workspace (`/workspace`)**: Full role-filtered work system, red-flag escalation engine, mobile-first Business Owner BMS, and Sales vs. Installment Payments ledger.

## Connecting Live Supabase & Custom Domain ($0 Free-Tier Stack)

1. Copy `.env.example` to `.env.local` and paste your Supabase project URL and publishable key.
2. Open your Supabase SQL Editor and run `supabase/migrations/0001_refinery_work_system.sql`.
3. Push to GitHub and import into **Vercel (Free Hobby Tier)**, then attach your custom domain.
4. *(Optional)* Connect **Resend Free Tier** (3,000 emails/month) as Custom SMTP in Supabase Auth to send notifications from your custom domain email at $0/month.

See [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) for full architecture and living project context.

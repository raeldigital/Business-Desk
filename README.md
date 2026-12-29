# Business Desk

> **By The Refinery** — Multi-tenant business operations, daily check-ins, escalation flags, sales health, stock, customers, weekly review, and Groq AI action drafting for any business in any industry.

See **[PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)** for full architecture, exact formulas, role dashboards, RLS rules, and roadmap.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Deployment ($0 Free-Tier Stack)

1. **Supabase Free Tier:** Create a project, run `supabase/migrations/0002_business_desk_v1.sql` in the SQL Editor, and copy your Project URL + Publishable Key.
2. **Groq Free Tier AI:** Get a free API key at https://console.groq.com/keys (`GROQ_API_KEY`) for AI meeting action drafting and weekly coaching suggestions (`llama-3.3-70b-versatile`).
3. **Vercel Free Hobby Tier:** Import `https://github.com/raeldigital/Business-Desk`, paste env vars from `.env.example`, and connect your custom domain.
4. **Resend Free Tier (Optional):** Connect your custom domain (3,000 emails/month free) as Custom SMTP in Supabase Auth.

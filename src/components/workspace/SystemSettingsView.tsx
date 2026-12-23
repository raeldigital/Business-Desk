"use client";

import React from "react";
import { Database, Globe, Mail, Palette, Settings, ShieldCheck } from "lucide-react";
import { BRAND } from "@/config/brand";
import { useRefinery } from "@/context/RefineryStore";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export function SystemSettingsView() {
  const { settings, updateSettings } = useRefinery();
  const supabaseLive = isSupabaseConfigured();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7428]">
          Founder &amp; CEO Configuration
        </span>
        <h1 className="text-2xl font-bold text-[#1E2235] tracking-tight mt-0.5">
          System Rules, Open Decisions &amp; Free-Tier Stack
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Every open governance question from Section 16 of{" "}
          <em>The Refinery Work System</em> roadmap is configurable right here
          without code changes.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Governance Toggles (PDF Section 16 Open Decisions) */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Settings className="w-4 h-4 text-[#9A7428]" />
            <h2 className="text-base font-bold text-[#1E2235]">
              Workflow &amp; Escalation Rules
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1E2235] mb-1">
                Red-Flag Grace Window (Decision #2)
              </label>
              <select
                value={settings.redFlagGraceHours}
                onChange={(e) =>
                  updateSettings({
                    redFlagGraceHours: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
              >
                <option value={0}>Immediate (Flag same hour deadline passes)</option>
                <option value={12}>12-hour grace period</option>
                <option value={24}>24-hour (next-day) grace period</option>
                <option value={48}>48-hour grace period</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2235] mb-1">
                Early Amber Warning Stage (Decision #2)
              </label>
              <select
                value={settings.amberWarningHours}
                onChange={(e) =>
                  updateSettings({
                    amberWarningHours: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
              >
                <option value={12}>12 hours before deadline</option>
                <option value={24}>24 hours before deadline</option>
                <option value={48}>48 hours before deadline</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#1E2235]">
                  Require Senior Coach Approval Before Publishing Projects (Decision #3)
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  When enabled, new projects created by an Execution Coach stay
                  in &ldquo;Pending CEO Approval&rdquo; until you approve them.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.requireCeoApproval}
                onChange={(e) =>
                  updateSettings({ requireCeoApproval: e.target.checked })
                }
                className="mt-1 h-5 w-5 accent-[#1E2235]"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#1E2235]">
                  Allow Execution Coaches to See Client Sales Logs (Decision #4)
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Lets coaches measure 90-day goal progress from real client
                  sales &amp; lead closing numbers. (Personal &ldquo;Private&rdquo;
                  My Day items remain private to the owner).
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.coachSeesClientSales}
                onChange={(e) =>
                  updateSettings({ coachSeesClientSales: e.target.checked })
                }
                className="mt-1 h-5 w-5 accent-[#1E2235]"
              />
            </label>
          </div>
        </div>

        {/* Right Column: Brand Tokens + Zero-Cost Infrastructure Status */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#9A7428]" />
              <h2 className="text-sm font-bold text-[#1E2235]">
                Active Brand Palette (src/config/brand.ts)
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl p-3 bg-[#1E2235] text-white">
                <p className="font-bold">Midnight Navy</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {BRAND.colors.navy}
                </p>
              </div>
              <div className="rounded-xl p-3 bg-[#C59B47] text-[#131624]">
                <p className="font-bold">Flame Gold</p>
                <p className="text-[11px] mt-0.5">{BRAND.colors.gold}</p>
              </div>
              <div className="rounded-xl p-3 bg-[#5A3E28] text-white">
                <p className="font-bold">Warm Bronze</p>
                <p className="text-[11px] text-amber-200 mt-0.5">
                  {BRAND.colors.bronze}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#1E2235] text-white p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#DCBA6A]" />
                Zero-Cost Production Stack (\$0/mo)
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                Ready
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <Database className="w-4 h-4 text-[#DCBA6A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">
                    Supabase Backend ({supabaseLive ? "Connected" : "Demo Store Active"})
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Run{" "}
                    <code className="text-[#E6C97A]">
                      supabase/migrations/0001_refinery_work_system.sql
                    </code>{" "}
                    in your Supabase SQL Editor and add keys to{" "}
                    <code className="text-[#E6C97A]">.env.local</code>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-[#DCBA6A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">
                    Vercel Hosting + Your Custom Domain (\$0)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Connect your GitHub repository to Vercel Hobby and point your
                    purchased domain DNS for free SSL &amp; instant deploys.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#DCBA6A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">
                    Resend Custom-Domain Email (3,000/mo Free)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Connect your domain to Resend Free SMTP inside Supabase Auth
                    so invites &amp; due-date alerts send from your company email.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

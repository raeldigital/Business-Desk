"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import { INDUSTRY_TEMPLATES } from "@/lib/industry-templates";

function LandingInner() {
  const router = useRouter();
  const params = useSearchParams();
  const previewPublic = params.get("public") === "1";
  const {
    hydrated,
    currentUser,
    users,
    memberships,
    businesses,
    roles,
    signInById,
  } = useBusinessDesk();

  useEffect(() => {
    if (hydrated && currentUser && !previewPublic) {
      router.replace("/workspace");
    }
  }, [hydrated, currentUser, previewPublic, router]);

  if (hydrated && currentUser && !previewPublic) {
    return (
      <div className="min-h-screen bg-[#131624] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <RefineryLogo variant="dark" size="lg" />
          <p className="text-sm text-slate-300 animate-pulse">
            Opening your Business Desk workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
      <header className="sticky top-0 z-40 bg-[#131624]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RefineryLogo variant="dark" size="sm" showSubtitle={false} />
            <div className="hidden sm:block border-l border-white/15 pl-3">
              <p className="text-xs font-bold text-white leading-none">
                Business Desk
              </p>
              <p className="text-[10px] text-[#DCBA6A] tracking-wider uppercase mt-0.5">
                By The Refinery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-200 hover:text-white border border-white/15"
            >
              Sign In
            </Link>
            <Link
              href="/login?tab=onboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm hover:brightness-105"
            >
              Set Up My Business
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-b from-[#131624] via-[#1E2235] to-[#181C2E] text-white py-16 lg:py-24">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, #C59B47 0%, rgba(197,155,71,0) 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C59B47]/15 border border-[#C59B47]/35 text-[#DCBA6A] text-xs font-semibold uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              One Platform · Any Industry · Phone-First
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
              Run Your Business Daily With{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6C97A] to-[#C59B47]">
                Zero Missed Work &amp; Live Sales Health.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              <strong>Business Desk</strong> gives every business owner and
              worker their own dashboard to delegate tasks, submit daily closing
              check-ins, catch missed deadlines with automatic escalation flags,
              track stock &amp; customers, and measure real money collected vs.
              target.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login?tab=onboard"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm min-h-[48px]"
              >
                Start 4-Step Business Setup
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login?tab=invite"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm min-h-[48px]"
              >
                I Have a Worker Invite
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#DCBA6A]">
                    Live Workspace Access
                  </p>
                  <h2 className="text-lg font-bold text-white">
                    Preview Any Role Dashboard
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  V1 + V2 + V3
                </span>
              </div>
              <p className="text-xs text-slate-300 mb-4">
                Explore Zara Bello Atelier (Fashion), Lekki Grill (Restaurant),
                multi-business login, and Platform Admin:
              </p>

              <div className="space-y-2">
                {users.map((u) => {
                  const uMems = memberships.filter(
                    (m) => m.userId === u.id && m.status === "active"
                  );
                  const bizLabels = uMems
                    .map((m) => businesses.find((b) => b.id === m.businessId)?.name)
                    .filter(Boolean)
                    .join(" · ");
                  const roleNames = uMems
                    .flatMap((m) =>
                      m.roleIds.map((rid) => roles.find((r) => r.id === rid)?.name)
                    )
                    .filter(Boolean)
                    .slice(0, 2)
                    .join(" + ");
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        signInById(u.id);
                        router.push("/workspace");
                      }}
                      className="w-full text-left flex items-center justify-between p-3 rounded-xl bg-[#131624]/80 hover:bg-[#C59B47]/15 border border-white/10 hover:border-[#C59B47]/50 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-[#C59B47]/20 border border-[#C59B47]/40 text-[#E6C97A] font-bold text-xs flex items-center justify-center shrink-0">
                          {u.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {u.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {u.isPlatformAdmin
                              ? "Platform Admin & Consultant (The Refinery)"
                              : `${roleNames} · ${bizLabels}`}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#9A7428]">
            One Configurable Workflow Engine
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1E2235] mt-1">
            Built to Fit Your Industry From Day One
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Object.values(INDUSTRY_TEMPLATES).map((tpl) => (
            <div
              key={tpl.key}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs"
            >
              <Layers className="w-5 h-5 text-[#9A7428] mb-3" />
              <h3 className="font-bold text-[#1E2235]">{tpl.label}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {tpl.tagline}
              </p>
              <p className="text-[11px] text-slate-400 mt-3">
                {tpl.defaultRoles.length} roles · {tpl.sampleTasks.length}{" "}
                starter tasks
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 bg-[#1E2235] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          {[
            {
              icon: ClipboardCheck,
              title: "Daily Closing Check-In",
              desc: "3 prompts compared directly against actual tasks completed that day.",
            },
            {
              icon: AlertTriangle,
              title: "4-Tier Escalation Flags",
              desc: "2h reminder → missed flag → 2 days Manager alert → 3 misses/week Owner alert.",
            },
            {
              icon: DollarSign,
              title: "Live Sales Health %",
              desc: "Money collected ÷ (monthly target × share of month gone). Green, Amber, or Red.",
            },
            {
              icon: Lock,
              title: "Strict Tenant Privacy",
              desc: "NDPA 2023 ready. Owner controls staff money visibility and consultant access.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="space-y-2">
                <Icon className="w-5 h-5 text-[#DCBA6A]" />
                <h3 className="font-bold">{f.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="bg-[#131624] text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#DCBA6A]" />
            <span>Business Desk · Built by The Refinery Transformation</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Multi-business single login
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> NDPA 2023 compliant
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#131624]" />}>
      <LandingInner />
    </Suspense>
  );
}

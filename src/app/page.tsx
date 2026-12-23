"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { useRefinery } from "@/context/RefineryStore";
import { ROLE_META } from "@/config/brand";

function LandingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stayOnLanding = searchParams.get("public") === "1";
  const { hydrated, currentUser, users, roles, signInByUserId } = useRefinery();

  // Automatic entry into the web app when an account session is already active!
  useEffect(() => {
    if (hydrated && currentUser && !stayOnLanding) {
      router.replace("/workspace");
    }
  }, [hydrated, currentUser, stayOnLanding, router]);

  const handleQuickEnter = (userId: string) => {
    signInByUserId(userId);
    router.push("/workspace");
  };

  if (hydrated && currentUser && !stayOnLanding) {
    return (
      <div className="min-h-screen bg-[#131624] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <RefineryLogo variant="dark" size="lg" />
          <p className="text-sm text-slate-300 animate-pulse">
            Opening your Refinery Work System dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
      {/* Top Executive Navigation */}
      <header className="sticky top-0 z-40 bg-[#131624]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <RefineryLogo variant="dark" size="md" />

          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300">
            <a href="#workflow" className="hover:text-[#DCBA6A] transition-colors">
              How It Works
            </a>
            <a href="#roles" className="hover:text-[#DCBA6A] transition-colors">
              Role Views
            </a>
            <a href="#bms" className="hover:text-[#DCBA6A] transition-colors">
              Business Owner Layer
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <Link
                href="/workspace"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#A87F2D] text-[#131624] font-semibold text-sm shadow-lg shadow-[#C59B47]/20 hover:brightness-110 transition-all"
              >
                Return to Workspace
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white border border-white/15 hover:border-white/30 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  href="/login?tab=register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#B38732] text-[#131624] font-semibold text-sm shadow-lg shadow-[#C59B47]/20 hover:-translate-y-0.5 transition-all"
                >
                  Client Account
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#131624] via-[#1E2235] to-[#191D2E] text-white pt-16 pb-24 lg:pt-24 lg:pb-28">
        <div
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, #C59B47 0%, rgba(197,155,71,0) 70%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C59B47]/15 border border-[#C59B47]/35 text-[#DCBA6A] text-xs font-semibold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                The Refinery Work System · Transformation Engine
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
                Turn Every Consultation Into a{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6C97A] via-[#C59B47] to-[#E6C97A]">
                  Living Execution & Business Management System.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Built exclusively for <strong>The Refinery</strong> and the
                businesses we consult. Every session produces a clear chain of{" "}
                <span className="text-white font-medium">
                  Periodic Goals → Projects → 1-Owner Tasks
                </span>{" "}
                with automatic red-flag escalation, creative delivery dates, and
                real-time sales health.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm shadow-xl shadow-[#C59B47]/25 hover:-translate-y-0.5 transition-all min-h-[48px]"
                >
                  Enter Work System
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login?tab=register"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-all min-h-[48px]"
                >
                  Create Business Owner Account
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-xl">
                <div>
                  <p className="text-2xl font-bold text-[#DCBA6A]">1 Owner</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    1 task, 1 owner, 1 strict deadline
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">Auto Red-Flag</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Task → Project → Goal risk escalation
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-400">100% Isolated</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Strict client-to-client privacy
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Instant Role Launchpad Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#DCBA6A]">
                      Interactive Live Preview
                    </span>
                    <h2 className="text-lg font-bold text-white mt-0.5">
                      Jump Straight Into Any Role
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Live Seeded Data
                  </span>
                </div>
                <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                  Click any account below to test how the exact same source of
                  truth filters dynamically by role — and remembers your session
                  automatically next visit:
                </p>

                <div className="space-y-2.5">
                  {[
                    "user-abiola",
                    "user-tunde",
                    "user-adaeze",
                    "user-kemi",
                    "user-seyi",
                  ].map((uid) => {
                    const u = users.find((x) => x.id === uid);
                    if (!u) return null;
                    const uRoles = roles.filter((r) => r.userId === u.id);
                    return (
                      <button
                        key={u.id}
                        onClick={() => handleQuickEnter(u.id)}
                        className="w-full text-left group flex items-center justify-between p-3 rounded-xl bg-[#131624]/80 hover:bg-[#C59B47]/15 border border-white/10 hover:border-[#C59B47]/50 transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-[#C59B47]/20 border border-[#C59B47]/40 text-[#E6C97A] font-bold text-xs flex items-center justify-center shrink-0">
                            {u.avatarInitials}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {u.fullName}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {uRoles.map((r) => (
                                <span
                                  key={r.id}
                                  className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-slate-300"
                                >
                                  {r.specialty || ROLE_META[r.role].shortLabel}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#DCBA6A] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Chain of Execution Section */}
      <section id="workflow" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#9A7428]">
            Seamless Hand-Offs
          </span>
          <h2 className="text-3xl font-bold text-[#1E2235] tracking-tight mt-2">
            From Senior Coach Consultation to Daily Business Results
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            Nothing is assigned to &ldquo;the team&rdquo; in general. Every
            action flows through a traceable chain with clear ownership.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: "01",
              icon: Layers,
              title: "Consultation & Overview",
              desc: "Senior Coach consults the business (with scheduled date, time & venue) and produces the Consultation Overview + 90-Day Execution Plan.",
            },
            {
              step: "02",
              icon: Target,
              title: "Execution Coach Breakdown",
              desc: "Execution Coach picks up the plan, structures Target & Action Projects, and breaks work into simple 1-owner, 1-deadline tasks.",
            },
            {
              step: "03",
              icon: Users,
              title: "Dual Team + Owner Delivery",
              desc: "Refinery specialists (Designer, Videographer, Editor, SMM) deliver creative work while the Business Owner executes growth outreach.",
            },
            {
              step: "04",
              icon: AlertTriangle,
              title: "Automatic Red-Flag Shield",
              desc: "A missed deadline immediately flags the Task overdue, marks the Project at risk, and escalates to the Goal so coaches intervene early.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-11 w-11 rounded-xl bg-[#1E2235] text-[#DCBA6A] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 font-mono">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="font-bold text-[#1E2235] text-base">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Business Owner BMS Highlight */}
      <section
        id="bms"
        className="py-20 bg-[#1E2235] text-white border-y border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#DCBA6A]">
                Post-Consultation Operating Layer
              </span>
              <h2 className="text-3xl font-bold tracking-tight">
                Becomes Each Client&rsquo;s Daily Business Management System
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                After consulting, business owners don&rsquo;t get handed a static
                PDF and left alone. They log straight into their mobile-first
                Refinery workspace to run their day, log sales &amp; installment
                payments in seconds, and see exact delivery dates from The
                Refinery&rsquo;s creative team.
              </p>
              <ul className="space-y-3 pt-2 text-sm text-slate-200">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                  <span>
                    <strong>My Day Schedule:</strong> Plan tasks + quick
                    self-added daily tasks in one view.
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                  <span>
                    <strong>Refinery Delivery View:</strong> Live delivery dates
                    for Brand Designer, Videographer &amp; Editor.
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <BarChart3 className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                  <span>
                    <strong>Sales Made vs. Payment Received:</strong> Built-in
                    installment &amp; outstanding balance tracking.
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                  <span>
                    <strong>Strict Client Privacy:</strong> Row-level isolation
                    ensures no business ever sees another&rsquo;s data.
                  </span>
                </li>
              </ul>
            </div>

            <div
              id="roles"
              className="grid sm:grid-cols-2 gap-4"
            >
              {[
                {
                  role: "Senior Coach / CEO",
                  desc: "Sees the whole organization, client health, sales vs. collected payments, and combined My Day across all held roles.",
                },
                {
                  role: "Execution Coach",
                  desc: "Holds consultation details, breaks projects into tasks with deadlines, and resolves red flags early.",
                },
                {
                  role: "Execution Team",
                  desc: "Designers, videographers, editors & SMMs see strictly their own tasks, deadlines, and priorities.",
                },
                {
                  role: "Sales Team & Business Owner",
                  desc: "Clear lead responsibilities, closing conversion, quick mobile sales logging, and 90-day goal velocity.",
                },
              ].map((card) => (
                <div
                  key={card.role}
                  className="rounded-2xl bg-white/[0.06] border border-white/10 p-5"
                >
                  <ShieldCheck className="w-5 h-5 text-[#DCBA6A] mb-3" />
                  <h3 className="font-bold text-white text-sm">{card.role}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#131624] text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <RefineryLogo variant="dark" size="sm" />
          <p className="text-xs text-center sm:text-right">
            © {new Date().getFullYear()} The Refinery Transformation. Organizational
            Work System &amp; Client Business Management Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#131624]" />}>
      <LandingContent />
    </Suspense>
  );
}

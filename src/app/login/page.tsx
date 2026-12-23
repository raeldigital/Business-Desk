"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, Mail, Shield, UserPlus } from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { useRefinery } from "@/context/RefineryStore";
import { ROLE_META } from "@/config/brand";
import { isSupabaseConfigured } from "@/lib/supabase/client";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "register" ? "register" : "signin";
  const [tab, setTab] = useState<"signin" | "register">(initialTab);

  const {
    hydrated,
    currentUser,
    users,
    roles,
    organizations,
    signInByEmail,
    signInByUserId,
    registerClientAccount,
  } = useRefinery();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  // Registration state
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace("/workspace");
    }
  }, [hydrated, currentUser, router]);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = signInByEmail(email);
    if (!res.ok) {
      setError(res.error || "Sign in failed.");
      return;
    }
    router.push("/workspace");
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !regEmail.trim() || !businessName.trim()) {
      setError("Please fill in your name, email, and business name.");
      return;
    }
    registerClientAccount({
      fullName,
      email: regEmail,
      businessName,
      industry: industry || "Growth Business",
      phone,
    });
    router.push("/workspace");
  };

  return (
    <div className="min-h-screen bg-[#131624] flex flex-col justify-between py-10 px-4 sm:px-6">
      <div className="max-w-5xl w-full mx-auto">
        <Link
          href="/?public=1"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Landing Page
        </Link>
      </div>

      <div className="max-w-5xl w-full mx-auto my-8 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Auth Form Card */}
        <div className="lg:col-span-6 bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8">
          <div className="mb-6">
            <RefineryLogo variant="light" size="md" />
            <h1 className="text-2xl font-bold text-[#1E2235] mt-5">
              {tab === "signin"
                ? "Sign in to your Workspace"
                : "Create Business Owner Account"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {tab === "signin"
                ? "Your session stays active so future visits open your dashboard automatically."
                : "Set up your isolated business management workspace inside The Refinery."}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 mb-6">
            <button
              type="button"
              onClick={() => {
                setTab("signin");
                setError("");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                tab === "signin"
                  ? "bg-[#1E2235] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Existing Account
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setError("");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                tab === "register"
                  ? "bg-[#1E2235] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              New Business Account
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {tab === "signin" ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Work or Business Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="abiola@therefinery.co or adaeze@luminamedspa.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C59B47] focus:border-[#C59B47]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#1E2235] hover:bg-[#282E47] text-white font-semibold text-sm transition-all min-h-[48px]"
              >
                Enter Dashboard
                <ArrowRight className="w-4 h-4 text-[#DCBA6A]" />
              </button>

              <p className="text-[11px] text-slate-500 text-center pt-1">
                {isSupabaseConfigured()
                  ? "Connected to Supabase Auth & Row-Level Security."
                  : "Running in Instant Live-Store Mode — connect Supabase keys in .env.local anytime."}
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Folake Adeyemi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    WhatsApp / Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Business Name *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Zenith Retail Ltd"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Retail, Logistics, Health"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#A97E2B] text-[#131624] font-bold text-sm shadow-md hover:brightness-105 transition-all min-h-[48px] mt-2"
              >
                <UserPlus className="w-4 h-4" />
                Create My Business Workspace
              </button>
            </form>
          )}
        </div>

        {/* Right Quick-Switch Role Directory (For Testing All 5 Roles + Multi-Role + Isolation) */}
        <div className="lg:col-span-6 bg-white/[0.05] border border-white/15 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-2 text-[#DCBA6A] text-xs font-bold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" />
            Role-Based Access &amp; Isolation Directory
          </div>
          <h2 className="text-lg font-bold">
            One-Click Sign In Across All 5 Roles
          </h2>
          <p className="text-xs text-slate-300 mt-1 mb-4 leading-relaxed">
            Test multi-role switching (Abiola holds CEO + Sales Lead + CKO),
            Execution Coach breakdown, Creative Team task-only focus, and strict
            isolation between Lumina MedSpa and Crestline Foods:
          </p>

          <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
            {users.map((u) => {
              const uRoles = roles.filter((r) => r.userId === u.id);
              const org = organizations.find(
                (o) => o.id === u.primaryOrganizationId
              );
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    signInByUserId(u.id);
                    router.push("/workspace");
                  }}
                  className="w-full text-left flex items-center justify-between p-3 rounded-xl bg-[#131624]/80 hover:bg-[#C59B47]/15 border border-white/10 hover:border-[#C59B47]/50 transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white truncate">
                        {u.fullName}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 shrink-0">
                        {org?.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {u.email}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {uRoles.map((r) => (
                        <span
                          key={r.id}
                          className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#C59B47]/20 text-[#E6C97A]"
                        >
                          {r.specialty || ROLE_META[r.role].label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-500">
        The Refinery Work System · Prepared for Abiola Samuel Omolayo
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#131624]" />}>
      <LoginFormContent />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Layers,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import { CURRENCIES, INDUSTRY_TEMPLATES } from "@/lib/industry-templates";
import type { IndustryKey } from "@/types/business-desk";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialTab =
    params.get("tab") === "onboard"
      ? "onboard"
      : params.get("tab") === "invite"
      ? "invite"
      : "signin";

  const [tab, setTab] = useState<"signin" | "onboard" | "invite">(initialTab);
  const {
    hydrated,
    currentUser,
    signInByEmailOrPhone,
    registerBusiness4Step,
    acceptInviteDemo,
    invites,
  } = useBusinessDesk();

  // Sign in state
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");

  // 4-step business onboarding state (Blueprint Page 1!)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [otpCode, setOtpCode] = useState("482910");
  const [password, setPassword] = useState("");
  const [ndpaConsent, setNdpaConsent] = useState(true);
  const [industry, setIndustry] = useState<IndustryKey>("fashion");
  const [currency, setCurrency] = useState("NGN");
  const [monthlyTarget, setMonthlyTarget] = useState("5000000");

  // Invite accept state
  const [inviteToken, setInviteToken] = useState(params.get("code") || "");

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace("/workspace");
    }
  }, [hydrated, currentUser, router]);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = signInByEmailOrPhone(identifier);
    if (!res.ok) {
      setError(res.error || "Sign in failed.");
      return;
    }
    router.push("/workspace");
  };

  const handleCompleteOnboarding = () => {
    if (!ownerName.trim() || !emailOrPhone.trim() || !businessName.trim()) {
      setError("Please complete all required fields.");
      setStep(1);
      return;
    }
    registerBusiness4Step({
      ownerName,
      emailOrPhone,
      businessName,
      industry,
      currency,
      monthlySalesTarget: Number(monthlyTarget) || 0,
    });
    router.push("/workspace");
  };

  const handleAcceptInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = acceptInviteDemo(inviteToken);
    if (!res.ok) {
      setError(res.error || "Invalid invite code.");
      return;
    }
    router.push("/workspace");
  };

  const selectedTpl = INDUSTRY_TEMPLATES[industry];

  return (
    <div className="min-h-screen bg-[#131624] flex flex-col justify-between py-8 px-4">
      <div className="max-w-xl w-full mx-auto">
        <Link
          href="/?public=1"
          className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Business Desk Overview
        </Link>
      </div>

      <div className="max-w-xl w-full mx-auto my-6 bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8">
        <RefineryLogo variant="light" size="md" />

        <div className="grid grid-cols-3 p-1 rounded-xl bg-slate-100 mt-6 mb-6 text-xs font-semibold">
          {(
            [
              { id: "signin", label: "Sign In" },
              { id: "onboard", label: "New Business" },
              { id: "invite", label: "Accept Invite" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setError("");
              }}
              className={`py-2 rounded-lg transition-all ${
                tab === t.id
                  ? "bg-[#1E2235] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        {tab === "signin" && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-[#1E2235]">
                Welcome back to Business Desk
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Owners, managers, and staff all sign in here and land directly on
                their own dashboard.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email or Phone Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="zara@zarabello.ng or +2348091112233"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#1E2235] text-white font-bold text-sm hover:bg-[#282E47] inline-flex items-center justify-center gap-2 min-h-[48px]"
            >
              Sign In
              <ArrowRight className="w-4 h-4 text-[#DCBA6A]" />
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              Demo emails: <code>zara@zarabello.ng</code> ·{" "}
              <code>tunde@zarabello.ng</code> · <code>musa@zarabello.ng</code> ·{" "}
              <code>abiola@therefinery.co</code>
            </p>
          </form>
        )}

        {tab === "onboard" && (
          <div className="space-y-5">
            {/* 4-Step Progress Indicator */}
            <div className="flex items-center justify-between gap-2">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex-1">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      s <= step ? "bg-[#C59B47]" : "bg-slate-200"
                    }`}
                  />
                  <p className="text-[10px] font-semibold text-slate-500 mt-1">
                    Step {s}
                  </p>
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3.5">
                <h1 className="text-lg font-bold text-[#1E2235] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#9A7428]" />
                  Business &amp; Owner Details
                </h1>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Folake Adeyemi"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone or Email *
                  </label>
                  <input
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="e.g. +2348012345678 or you@business.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Name *
                  </label>
                  <input
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Maison Kemi Couture"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!ownerName.trim() || !emailOrPhone.trim() || !businessName.trim()) {
                      setError("Enter your name, phone/email, and business name.");
                      return;
                    }
                    setError("");
                    setStep(2);
                  }}
                  className="w-full py-3 rounded-xl bg-[#1E2235] text-white font-bold text-sm"
                >
                  Continue to Verification →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3.5">
                <h1 className="text-lg font-bold text-[#1E2235] flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#9A7428]" />
                  Verify Code &amp; Set Password
                </h1>
                <p className="text-xs text-slate-500">
                  We simulated sending a 6-digit one-time code to{" "}
                  <strong>{emailOrPhone}</strong>.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      One-Time Code (OTP)
                    </label>
                    <input
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Create Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ndpaConsent}
                    onChange={(e) => setNdpaConsent(e.target.checked)}
                    className="mt-0.5 accent-[#1E2235]"
                  />
                  <span>
                    I consent to Business Desk processing my business and staff
                    data strictly inside our private workspace in line with the{" "}
                    <strong>Nigeria Data Protection Act 2023</strong>.
                  </span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-600"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!ndpaConsent) {
                        setError("Please accept the NDPA 2023 privacy consent to continue.");
                        return;
                      }
                      setError("");
                      setStep(3);
                    }}
                    className="flex-1 py-3 rounded-xl bg-[#1E2235] text-white font-bold text-sm"
                  >
                    Continue to Industry &amp; Target →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h1 className="text-lg font-bold text-[#1E2235] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#9A7428]" />
                  Pick Industry, Currency &amp; Monthly Target
                </h1>
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.values(INDUSTRY_TEMPLATES).map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => setIndustry(tpl.key)}
                      className={`text-left rounded-xl border p-3 transition-all ${
                        industry === tpl.key
                          ? "bg-[#1E2235] text-white border-[#C59B47]"
                          : "bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <p className="text-xs font-bold">{tpl.label}</p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          industry === tpl.key ? "text-[#DCBA6A]" : "text-slate-500"
                        }`}
                      >
                        {tpl.tagline}
                      </p>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Currency
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Monthly Sales Target
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={monthlyTarget}
                      onChange={(e) => setMonthlyTarget(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-600"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="flex-1 py-3 rounded-xl bg-[#1E2235] text-white font-bold text-sm"
                  >
                    Preview Loaded Setup →
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h1 className="text-lg font-bold text-[#1E2235] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Ready to Launch {businessName}
                </h1>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-xs">
                  <div>
                    <span className="font-bold text-[#1E2235]">Workflow Stages:</span>{" "}
                    <span className="text-slate-600">{selectedTpl.tagline}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[#1E2235]">
                      {selectedTpl.defaultRoles.length} Roles Loaded:
                    </span>{" "}
                    <span className="text-slate-600">
                      {selectedTpl.defaultRoles.map((r) => r.name).join(", ")}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-[#1E2235]">
                      {selectedTpl.sampleTasks.length} Starter Tasks:
                    </span>
                    <ul className="list-disc pl-4 mt-1 text-slate-600 space-y-0.5">
                      {selectedTpl.sampleTasks.map((st) => (
                        <li key={st.title}>{st.title}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-600"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleCompleteOnboarding}
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm shadow-md"
                  >
                    Launch My Business Desk
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "invite" && (
          <form onSubmit={handleAcceptInvite} className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-[#1E2235] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#9A7428]" />
                Accept Worker Invite
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Paste the invite code your Owner or Manager generated in Team &amp;
                Roles.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invite Code
              </label>
              <input
                required
                value={inviteToken}
                onChange={(e) => setInviteToken(e.target.value)}
                placeholder="e.g. A1B2C3D4"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono uppercase tracking-widest"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm"
            >
              Verify &amp; Enter My Dashboard
            </button>
            {invites.filter((i) => i.status === "pending").length > 0 && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                <p className="font-bold text-[#1E2235] mb-1">
                  Pending Invites (Demo Quick Fill):
                </p>
                {invites
                  .filter((i) => i.status === "pending")
                  .map((inv) => (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => setInviteToken(inv.token)}
                      className="block w-full text-left py-1 text-[#9A7428] hover:underline"
                    >
                      {inv.fullName} — Code: <strong>{inv.token}</strong>
                    </button>
                  ))}
              </div>
            )}
          </form>
        )}
      </div>

      <div className="text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#DCBA6A]" />
        Private multi-tenant isolation · NDPA 2023 ready
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#131624]" />}>
      <LoginInner />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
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
    supabaseReady,
    currentUser,
    signInWithPassword,
    resetPasswordForEmail,
    registerBusiness4Step,
    acceptWorkerInvite,
  } = useBusinessDesk();

  const [busy, setBusy] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Sign in state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // 4-step business onboarding state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ndpaConsent, setNdpaConsent] = useState(true);
  const [industry, setIndustry] = useState<IndustryKey>("fashion");
  const [currency, setCurrency] = useState("NGN");
  const [monthlyTarget, setMonthlyTarget] = useState("5000000");

  // Worker invite acceptance state
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [inviteToken, setInviteToken] = useState(params.get("code") || "");

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace("/workspace");
    }
  }, [hydrated, currentUser, router]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    const res = await signInWithPassword(loginEmail, loginPassword);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Sign in failed.");
      return;
    }
    router.push("/workspace");
  };

  const handleCompleteOnboarding = async () => {
    setError("");
    setInfo("");
    if (!ownerName.trim() || !ownerEmail.trim() || !businessName.trim() || ownerPassword.length < 6) {
      setError("Enter your name, email, business name, and a password (min 6 characters).");
      return;
    }
    setBusy(true);
    const res = await registerBusiness4Step({
      ownerName,
      email: ownerEmail,
      password: ownerPassword,
      businessName,
      industry,
      currency,
      monthlySalesTarget: Number(monthlyTarget) || 0,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Could not create business.");
      return;
    }
    if (res.needsEmailConfirmation) {
      setInfo(
        "Check your email to confirm your account, then sign in here to finish entering your dashboard."
      );
      setTab("signin");
      return;
    }
    router.push("/workspace");
  };

  const handleAcceptInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    const res = await acceptWorkerInvite(
      inviteName,
      inviteEmail,
      invitePassword,
      inviteToken
    );
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Could not accept invite.");
      return;
    }
    if (res.needsEmailConfirmation) {
      setInfo("Confirm your email address first, then sign in with your invite code.");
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

        {!supabaseReady && (
          <div className="mt-5 rounded-xl bg-amber-50 border border-amber-300 p-4 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Supabase Environment Keys Required</p>
              <p className="mt-0.5 text-amber-900">
                Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{" "}
                <code>.env.local</code> (or Vercel Environment Variables) and run{" "}
                <code>supabase/migrations/0002_business_desk_v1.sql</code>.
              </p>
            </div>
          </div>
        )}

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
                setInfo("");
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
        {info && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 font-medium">
            {info}
          </div>
        )}

        {tab === "signin" && !forgotMode && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-[#1E2235]">
                Sign in to Business Desk
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Owners, managers, and staff all sign in here and land directly on
                their role dashboard.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError("");
                    setInfo("");
                  }}
                  className="text-[11px] font-semibold text-[#9A7428] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-[#1E2235] text-white font-bold text-sm hover:bg-[#282E47] inline-flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60"
            >
              {busy ? "Signing In..." : "Sign In"}
              <ArrowRight className="w-4 h-4 text-[#DCBA6A]" />
            </button>
          </form>
        )}

        {tab === "signin" && forgotMode && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setInfo("");
              setBusy(true);
              const res = await resetPasswordForEmail(loginEmail);
              setBusy(false);
              if (!res.ok) setError(res.error || "Could not send reset email.");
              else {
                setInfo("Reset link sent! Check your email inbox.");
                setForgotMode(false);
              }
            }}
            className="space-y-4"
          >
            <h1 className="text-xl font-bold text-[#1E2235]">Reset Password</h1>
            <p className="text-xs text-slate-500">
              Enter your email address and we&rsquo;ll send you a reset link.
            </p>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-[#1E2235] text-white font-bold text-sm disabled:opacity-60"
            >
              {busy ? "Sending..." : "Send Reset Link"}
            </button>
            <button
              type="button"
              onClick={() => setForgotMode(false)}
              className="w-full text-xs text-slate-500 hover:underline"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {tab === "onboard" && (
          <div className="space-y-5">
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
                    Work Email *
                  </label>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="you@business.com"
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
                    if (!ownerName.trim() || !ownerEmail.trim() || !businessName.trim()) {
                      setError("Enter your name, email, and business name.");
                      return;
                    }
                    setError("");
                    setStep(2);
                  }}
                  className="w-full py-3 rounded-xl bg-[#1E2235] text-white font-bold text-sm"
                >
                  Continue to Password &amp; Privacy →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3.5">
                <h1 className="text-lg font-bold text-[#1E2235] flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#9A7428]" />
                  Create Password &amp; NDPA Consent
                </h1>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Account Password (min 6 characters) *
                  </label>
                  <input
                    type="password"
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    placeholder="Choose a strong password"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ndpaConsent}
                    onChange={(e) => setNdpaConsent(e.target.checked)}
                    className="mt-0.5 accent-[#1E2235]"
                  />
                  <span>
                    I consent to Business Desk storing my business and staff
                    records strictly inside our isolated private workspace in
                    line with the{" "}
                    <Link href="/privacy" className="underline font-bold text-[#1E2235]">
                      Nigeria Data Protection Act 2023
                    </Link>
                    .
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
                      if (ownerPassword.length < 6) {
                        setError("Password must be at least 6 characters.");
                        return;
                      }
                      if (!ndpaConsent) {
                        setError("Please accept NDPA 2023 privacy consent.");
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
                          : "bg-slate-50 text-slate-800 border-slate-200"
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
                    Review &amp; Launch →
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
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                  <p>
                    <strong>Workflow:</strong> {selectedTpl.tagline}
                  </p>
                  <p>
                    <strong>Roles Loaded:</strong>{" "}
                    {selectedTpl.defaultRoles.map((r) => r.name).join(", ")}
                  </p>
                  <p>
                    <strong>Starter Tasks:</strong> {selectedTpl.sampleTasks.length}{" "}
                    recurring/SOP tasks ready for delegation.
                  </p>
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
                    disabled={busy}
                    onClick={handleCompleteOnboarding}
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm shadow-md disabled:opacity-60"
                  >
                    {busy ? "Creating Workspace..." : "Create My Business Desk"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "invite" && (
          <form onSubmit={handleAcceptInvite} className="space-y-3.5">
            <div>
              <h1 className="text-xl font-bold text-[#1E2235] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#9A7428]" />
                Accept Worker Invite
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Enter your invite code and account details to join your team.
              </p>
            </div>
            <input
              required
              value={inviteToken}
              onChange={(e) => setInviteToken(e.target.value)}
              placeholder="Invite Code (e.g. A1B2C3D4) *"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono uppercase tracking-widest"
            />
            <input
              required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Your Full Name *"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Your Email *"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={invitePassword}
              onChange={(e) => setInvitePassword(e.target.value)}
              placeholder="Create (or enter existing) Password *"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm disabled:opacity-60"
            >
              {busy ? "Joining Team..." : "Verify & Enter My Dashboard"}
            </button>
          </form>
        )}
      </div>

      <div className="text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#DCBA6A]" />
        Server-enforced Supabase RLS · NDPA 2023 ready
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

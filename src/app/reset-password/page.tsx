"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound } from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { useBusinessDesk } from "@/context/BusinessDeskStore";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { updatePassword } = useBusinessDesk();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    const res = await updatePassword(password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Could not update password.");
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/workspace"), 1200);
  };

  return (
    <div className="min-h-screen bg-[#131624] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 sm:p-8 space-y-5">
        <RefineryLogo variant="light" size="sm" showSubtitle={false} />
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[#1E2235] flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#9A7428]" />
            Set a New Password
          </h1>
          <p className="text-xs text-slate-500">
            Choose a new password for your Business Desk account.
          </p>
        </div>

        {done ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Password updated! Opening your workspace...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#1E2235] text-white font-bold text-sm disabled:opacity-60"
            >
              {busy ? "Updating..." : "Update Password"}
            </button>
            <div className="text-center">
              <Link href="/login" className="text-xs text-slate-500 hover:underline">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

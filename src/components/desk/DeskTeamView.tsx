"use client";

import React, { useState } from "react";
import {
  Copy,
  History,
  Lock,
  Plus,
  Shield,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import type { BaseRoleType } from "@/types/business-desk";

export function DeskTeamView() {
  const {
    currentUser,
    activeBusiness,
    isOwner,
    canManage,
    users,
    roles,
    memberships,
    invites,
    tasks,
    auditLogs,
    inviteWorker,
    removeWorker,
    createCustomRole,
    renameRole,
    updateBusinessSettings,
  } = useBusinessDesk();

  const [invName, setInvName] = useState("");
  const [invContact, setInvContact] = useState("");
  const [invRoleIds, setInvRoleIds] = useState<string[]>([]);
  const [lastCreatedCode, setLastCreatedCode] = useState<string | null>(null);

  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleKey, setNewRoleKey] = useState<BaseRoleType>("production");
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);
  const [reassignTo, setReassignTo] = useState("");

  if (!currentUser || !activeBusiness) return null;

  const bizRoles = roles.filter((r) => r.businessId === activeBusiness.id);
  const activeMembers = memberships.filter(
    (m) => m.businessId === activeBusiness.id && m.status === "active"
  );
  const removedMembers = memberships.filter(
    (m) => m.businessId === activeBusiness.id && m.status === "removed"
  );
  const bizInvites = invites.filter(
    (i) => i.businessId === activeBusiness.id && i.status === "pending"
  );
  const bizLogs = auditLogs
    .filter((l) => l.businessId === activeBusiness.id)
    .slice(0, 12);

  const toggleInvRole = (rid: string) => {
    setInvRoleIds((prev) =>
      prev.includes(rid) ? prev.filter((x) => x !== rid) : [...prev, rid]
    );
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invContact.trim()) return;
    const chosen = invRoleIds.length
      ? invRoleIds
      : bizRoles[2]?.id
      ? [bizRoles[2].id]
      : [bizRoles[0].id];
    const inv = await inviteWorker(invName, invContact, chosen);
    if (inv) setLastCreatedCode(inv.token);
    setInvName("");
    setInvContact("");
    setInvRoleIds([]);
  };

  const handleConfirmRemove = () => {
    if (!removingUserId) return;
    removeWorker(removingUserId, reassignTo || currentUser.id);
    setRemovingUserId(null);
    setReassignTo("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2235]">
          Team, Roles, Privacy &amp; History
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Invite workers, rename or create roles, remove staff safely, and control
          who sees money or consultant access.
        </p>
      </div>

      {/* Owner Privacy & Target Settings (Blueprint Rules Page 4) */}
      {isOwner && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#9A7428]" />
            Owner Privacy &amp; Target Controls
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <label className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 cursor-pointer text-xs">
              <div>
                <p className="font-bold text-[#1E2235] flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Staff See Money Totals
                </p>
                <p className="text-slate-500 mt-0.5">
                  Off by default — non-sales staff cannot see totals.
                </p>
              </div>
              <input
                type="checkbox"
                checked={activeBusiness.staffCanSeeMoney}
                onChange={(e) =>
                  updateBusinessSettings({ staffCanSeeMoney: e.target.checked })
                }
                className="h-5 w-5 accent-[#1E2235]"
              />
            </label>

            <label className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 cursor-pointer text-xs">
              <div>
                <p className="font-bold text-[#1E2235]">
                  Outside Consultant Access
                </p>
                <p className="text-slate-500 mt-0.5">
                  The Refinery sees your business only while enabled.
                </p>
              </div>
              <input
                type="checkbox"
                checked={activeBusiness.consultantAccessGranted}
                onChange={(e) =>
                  updateBusinessSettings({
                    consultantAccessGranted: e.target.checked,
                  })
                }
                className="h-5 w-5 accent-[#1E2235]"
              />
            </label>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs">
              <label className="font-bold text-[#1E2235] block mb-1">
                Monthly Sales Target ({activeBusiness.currency})
              </label>
              <input
                type="number"
                value={activeBusiness.monthlySalesTarget}
                onChange={(e) =>
                  updateBusinessSettings({
                    monthlySalesTarget: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Invite Worker + Team List */}
        <div className="lg:col-span-7 space-y-5">
          {canManage && (
            <form
              onSubmit={handleInvite}
              className="rounded-2xl bg-white border border-[#C59B47]/40 p-5 space-y-3 shadow-xs"
            >
              <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#9A7428]" />
                Invite a Worker (Generates Invite Code/Link)
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  placeholder="Worker full name *"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  value={invContact}
                  onChange={(e) => setInvContact(e.target.value)}
                  placeholder="Phone or email *"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {bizRoles.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggleInvRole(r.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                      invRoleIds.includes(r.id)
                        ? "bg-[#1E2235] text-[#DCBA6A] border-[#1E2235]"
                        : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-xs"
              >
                Create Invite Link
              </button>
              {lastCreatedCode && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-center justify-between">
                  <span>
                    Invite created! Code: <strong>{lastCreatedCode}</strong>{" "}
                    (use on Login → Accept Invite)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard?.writeText(lastCreatedCode)
                    }
                    className="inline-flex items-center gap-1 font-bold"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Active Members */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1E2235]">
              Active Team ({activeMembers.length})
            </h2>
            {activeMembers.map((m) => {
              const u = users.find((x) => x.id === m.userId);
              const memberRoleNames = m.roleIds
                .map((rid) => bizRoles.find((r) => r.id === rid)?.name)
                .filter(Boolean);
              const openTaskCount = tasks.filter(
                (t) =>
                  t.businessId === activeBusiness.id &&
                  t.ownerId === m.userId &&
                  t.status !== "done"
              ).length;
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1E2235] truncate">
                      {u?.fullName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {memberRoleNames.join(" + ")} · {openTaskCount} open task
                      {openTaskCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  {isOwner && m.userId !== currentUser.id && (
                    <button
                      onClick={() => {
                        setRemovingUserId(m.userId);
                        setReassignTo(currentUser.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-red-700 hover:bg-red-50 border border-red-200"
                    >
                      <UserMinus className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
              );
            })}

            {bizInvites.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase text-slate-400 mb-1.5">
                  Pending Invites
                </p>
                {bizInvites.map((inv) => (
                  <p key={inv.id} className="text-xs text-slate-600 py-0.5">
                    {inv.fullName} ({inv.emailOrPhone}) — Code:{" "}
                    <strong>{inv.token}</strong>
                  </p>
                ))}
              </div>
            )}

            {removedMembers.length > 0 && (
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                {removedMembers.length} removed worker(s) — access revoked,
                records preserved.
              </p>
            )}
          </div>
        </div>

        {/* Right: Customizable Roles & Audit History */}
        <div className="lg:col-span-5 space-y-5">
          {isOwner && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1E2235]">
                Customize / Rename Roles
              </h2>
              <div className="space-y-2">
                {bizRoles.map((r) => (
                  <div key={r.id} className="flex items-center gap-2">
                    <input
                      defaultValue={r.name}
                      onBlur={(e) => {
                        if (e.target.value !== r.name) {
                          renameRole(r.id, e.target.value);
                        }
                      }}
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#1E2235]"
                    />
                    <span className="text-[10px] uppercase text-slate-400 w-16 text-right">
                      {r.key}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <input
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="New role name"
                  className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <select
                  value={newRoleKey}
                  onChange={(e) => setNewRoleKey(e.target.value as BaseRoleType)}
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs bg-white"
                >
                  <option value="production">Production</option>
                  <option value="sales">Sales</option>
                  <option value="stock">Stock</option>
                  <option value="creative">Creative</option>
                  <option value="manager">Manager</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    createCustomRole(newRoleName, newRoleKey, "Custom role");
                    setNewRoleName("");
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1E2235] text-white text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <History className="w-4 h-4 text-[#9A7428]" />
              Audit History
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {bizLogs.map((l) => (
                <div
                  key={l.id}
                  className="text-xs text-slate-600 border-b border-slate-100 pb-2 last:border-0"
                >
                  <p className="text-[#1E2235]">{l.summary}</p>
                  <p className="text-[10px] text-slate-400">
                    {new Date(l.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Remove Worker + Reassign Open Tasks Modal */}
      {removingUserId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-[#1E2235]">
              Remove Worker &amp; Reassign Open Tasks
            </h3>
            <p className="text-xs text-slate-600">
              Their login access ends immediately while all historical records stay
              safe. Choose who receives their open tasks:
            </p>
            <select
              value={reassignTo}
              onChange={(e) => setReassignTo(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
            >
              {activeMembers
                .filter((m) => m.userId !== removingUserId)
                .map((m) => {
                  const u = users.find((x) => x.id === m.userId);
                  return (
                    <option key={m.userId} value={m.userId}>
                      {u?.fullName}
                    </option>
                  );
                })}
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRemovingUserId(null)}
                className="px-4 py-2 text-sm text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRemove}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-sm"
              >
                Remove &amp; Reassign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

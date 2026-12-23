"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Plus,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { useRefinery } from "@/context/RefineryStore";
import {
  computeSaleBalances,
  formatDateTime,
  formatMoney,
} from "@/lib/escalation";
import type { LeadItem, LeadStage } from "@/types/refinery";

export function SalesHealthView() {
  const {
    currentUser,
    currentUserRoles,
    organizations,
    users,
    roles,
    sales,
    leads,
    settings,
    inspectedOrgId,
    createSaleRecord,
    recordSalePayment,
    createLead,
    updateLeadStage,
  } = useRefinery();

  // Fast Mobile Sale Logger State
  const [saleOrgId, setSaleOrgId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [saleAmount, setSaleAmount] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paidInFull, setPaidInFull] = useState(true);

  // Quick Lead Form State
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadContact, setLeadContact] = useState("");
  const [leadSource, setLeadSource] = useState<LeadItem["source"]>("referral");
  const [leadValue, setLeadValue] = useState("");

  // Installment top-up prompt state
  const [collectingSaleId, setCollectingSaleId] = useState<string | null>(null);
  const [collectInput, setCollectInput] = useState("");

  if (!currentUser) return null;

  const heldRoles = currentUserRoles.map((r) => r.role);
  const isCeo = heldRoles.includes("ceo");
  const isExecCoach = heldRoles.includes("execution_coach");
  const isBusinessOwner =
    heldRoles.includes("business_owner") && !isCeo && !isExecCoach;

  // Enforce Section 16 #4 privacy toggle when Execution Coach views client sales
  const coachBlockedFromClientSales =
    isExecCoach && !isCeo && !settings.coachSeesClientSales;

  const defaultOrgId =
    inspectedOrgId !== "all"
      ? inspectedOrgId
      : currentUser.primaryOrganizationId;

  const matchesScope = (orgId: string) => {
    if (isBusinessOwner) return orgId === currentUser.primaryOrganizationId;
    if (coachBlockedFromClientSales) return orgId === "org-refinery";
    if (inspectedOrgId !== "all") return orgId === inspectedOrgId;
    return true;
  };

  const visibleSales = sales.filter((s) => matchesScope(s.organizationId));
  const visibleLeads = leads.filter((l) => matchesScope(l.organizationId));

  const totalSaleMade = visibleSales.reduce((acc, s) => acc + s.saleAmount, 0);
  const totalPaymentReceived = visibleSales.reduce(
    (acc, s) => acc + s.amountPaid,
    0
  );
  const totalBalanceDue = visibleSales.reduce(
    (acc, s) => acc + computeSaleBalances(s).balanceDue,
    0
  );
  const collectionPct =
    totalSaleMade > 0
      ? Math.round((totalPaymentReceived / totalSaleMade) * 100)
      : 100;

  const unclosedLeads = visibleLeads.filter(
    (l) => l.stage !== "closed_won" && l.stage !== "closed_lost"
  );
  const wonLeads = visibleLeads.filter((l) => l.stage === "closed_won");

  const salesTeamRoles = roles.filter(
    (r) => r.role === "sales_lead" || r.role === "sales_member"
  );

  const handleLogSale = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(saleAmount);
    if (!customerName.trim() || !description.trim() || total <= 0) return;
    const paid = paidInFull ? total : Math.max(0, Number(amountPaid) || 0);

    createSaleRecord({
      organizationId: isBusinessOwner
        ? currentUser.primaryOrganizationId
        : saleOrgId || defaultOrgId,
      customerName: customerName.trim(),
      description: description.trim(),
      currency,
      saleAmount: total,
      amountPaid: Math.min(total, paid),
    });

    setCustomerName("");
    setDescription("");
    setSaleAmount("");
    setAmountPaid("");
    setPaidInFull(true);
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim()) return;
    createLead({
      organizationId: isBusinessOwner
        ? currentUser.primaryOrganizationId
        : saleOrgId || defaultOrgId,
      contactName: leadName.trim(),
      companyName: leadCompany.trim() || undefined,
      contactInfo: leadContact.trim() || "Direct inquiry",
      source: leadSource,
      expectedValue: Number(leadValue) || 0,
      currency,
    });
    setLeadName("");
    setLeadCompany("");
    setLeadContact("");
    setLeadValue("");
    setShowLeadForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7428]">
          Business Health · Sales Made vs. Payments Received
        </span>
        <h1 className="text-2xl font-bold text-[#1E2235] tracking-tight mt-0.5">
          {isBusinessOwner
            ? "Quick Sales Log, Installments & Incoming Leads"
            : "Sales, Payments, Unclosed Leads & Business Health"}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Tracks <strong>Sale Made</strong> separately from{" "}
          <strong>Payment Received</strong> so installment balances and unclosed
          leads surface immediately.
        </p>
      </div>

      {/* Top Financial Health Strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Sales Made
            </span>
            <TrendingUp className="w-4 h-4 text-[#1E2235]" />
          </div>
          <p className="text-2xl font-bold text-[#1E2235] mt-2">
            {formatMoney(totalSaleMade, "NGN")}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Across {visibleSales.length} recorded sale
            {visibleSales.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">
              Cash / Payments Received
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-900 mt-2">
            {formatMoney(totalPaymentReceived, "NGN")}
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-emerald-200 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full"
              style={{ width: `${collectionPct}%` }}
            />
          </div>
          <p className="text-[11px] text-emerald-800 mt-1 font-medium">
            {collectionPct}% cash collection rate
          </p>
        </div>

        <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">
              Outstanding Installment Balance
            </span>
            <CreditCard className="w-4 h-4 text-amber-700" />
          </div>
          <p className="text-2xl font-bold text-amber-900 mt-2">
            {formatMoney(totalBalanceDue, "NGN")}
          </p>
          <p className="text-xs text-amber-800 mt-1">
            {
              visibleSales.filter(
                (s) => computeSaleBalances(s).balanceDue > 0
              ).length
            }{" "}
            part-paid / unpaid invoice(s)
          </p>
        </div>
      </div>

      {/* Main Split: Quick Sale Logger + Sales Ledger | Leads & Sales Team Clarity */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT (7 cols): Quick Mobile-First Sale Logger + Sales History */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleLogSale}
            className="rounded-2xl bg-white border border-[#C59B47]/40 shadow-sm p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1E2235] flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#9A7428]" />
                Log a Sale in Seconds
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                Updates Goal Progress Live
              </span>
            </div>

            {!isBusinessOwner && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account / Organization
                </label>
                <select
                  value={saleOrgId || defaultOrgId}
                  onChange={(e) => setSaleOrgId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer / Buyer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Mrs. Okonjo / MegaMart"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  What Was Sold *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Executive Package / 10 Pallets"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                >
                  {BRAND.currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Sale Amount *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={saleAmount}
                  onChange={(e) => setSaleAmount(e.target.value)}
                  placeholder="1500000"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setPaidInFull((p) => !p)}
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                    paidInFull
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-amber-50 text-amber-900 border-amber-300"
                  }`}
                >
                  {paidInFull ? "✓ Paid in Full" : "Part-Payment / Installment"}
                </button>
              </div>
            </div>

            {!paidInFull && (
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5">
                <label className="block text-xs font-semibold text-amber-900 mb-1">
                  Payment Received Today (Installment Deposit)
                </label>
                <input
                  type="number"
                  min="0"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder="Enter amount actually paid so far..."
                  className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm"
                />
                {Number(saleAmount) > 0 && (
                  <p className="text-[11px] text-amber-800 mt-1.5 font-medium">
                    Outstanding Balance to Track:{" "}
                    <strong>
                      {formatMoney(
                        Math.max(
                          0,
                          Number(saleAmount) - (Number(amountPaid) || 0)
                        ),
                        currency
                      )}
                    </strong>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#A97E2B] text-[#131624] font-bold text-sm shadow-md hover:brightness-105 min-h-[46px]"
            >
              + Record Sale &amp; Payment
            </button>
          </form>

          {/* Recorded Sales & Installment Collection List */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs">
            <h3 className="text-base font-bold text-[#1E2235] mb-4">
              Sales &amp; Payment Ledger
            </h3>
            <div className="space-y-3">
              {visibleSales.map((sale) => {
                const org = organizations.find(
                  (o) => o.id === sale.organizationId
                );
                const { balanceDue, status } = computeSaleBalances(sale);
                return (
                  <div
                    key={sale.id}
                    className="rounded-xl border border-slate-200/90 p-4 bg-slate-50/50 space-y-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1E2235]">
                            {sale.customerName}
                          </span>
                          {!isBusinessOwner && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                              {org?.name}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600">
                          {sale.description} ·{" "}
                          <span className="text-slate-400">
                            {formatDateTime(sale.soldAt)}
                          </span>
                        </p>
                      </div>

                      <span
                        className={`self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          status === "paid_in_full"
                            ? "bg-emerald-100 text-emerald-800"
                            : status === "part_paid"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {status === "paid_in_full"
                          ? "Paid in Full"
                          : status === "part_paid"
                          ? "Part-Paid Installment"
                          : "Unpaid"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-xs">
                      <div>
                        <span className="text-slate-500 block text-[10px]">
                          Sale Made
                        </span>
                        <strong className="text-[#1E2235]">
                          {formatMoney(sale.saleAmount, sale.currency)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">
                          Payment Received
                        </span>
                        <strong className="text-emerald-700">
                          {formatMoney(sale.amountPaid, sale.currency)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">
                          Balance Due
                        </span>
                        <strong
                          className={
                            balanceDue > 0 ? "text-amber-700" : "text-slate-400"
                          }
                        >
                          {formatMoney(balanceDue, sale.currency)}
                        </strong>
                      </div>
                    </div>

                    {balanceDue > 0 && (
                      <div className="pt-2">
                        {collectingSaleId === sale.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={collectInput}
                              onChange={(e) => setCollectInput(e.target.value)}
                              placeholder={`Max ${balanceDue}`}
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                recordSalePayment(
                                  sale.id,
                                  Number(collectInput) || balanceDue
                                );
                                setCollectingSaleId(null);
                                setCollectInput("");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                            >
                              Confirm Receipt
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCollectingSaleId(sale.id);
                              setCollectInput(String(balanceDue));
                            }}
                            className="text-xs font-bold text-[#9A7428] hover:underline"
                          >
                            + Record Installment Payment Received
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT (5 cols): Leads & Unclosed Funnel Diagnostic + Sales Team Responsibilities */}
        <div className="lg:col-span-5 space-y-6">
          {/* CEO Diagnostic Warning: Leads coming in but not closing (PDF Section 8 & 10) */}
          {unclosedLeads.length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-amber-950">
                  Closing Alert: {unclosedLeads.length} Active Lead
                  {unclosedLeads.length === 1 ? "" : "s"} Not Yet Closed
                </p>
                <p className="text-amber-800 mt-0.5 leading-relaxed">
                  Expected value sitting in open pipeline:{" "}
                  <strong>
                    {formatMoney(
                      unclosedLeads.reduce((s, l) => s + l.expectedValue, 0),
                      "NGN"
                    )}
                  </strong>{" "}
                  ({wonLeads.length} closed won so far).
                </p>
              </div>
            </div>
          )}

          {/* Leads & Closing Pipeline */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#1E2235]">
                  Incoming Leads &amp; Closing
                </h2>
                <p className="text-xs text-slate-500">
                  Update stage as leads move to Closed Won
                </p>
              </div>
              <button
                onClick={() => setShowLeadForm((s) => !s)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#1E2235] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5 text-[#DCBA6A]" />
                Add Lead
              </button>
            </div>

            {showLeadForm && (
              <form
                onSubmit={handleCreateLead}
                className="mb-4 rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5"
              >
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Contact Name *"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={leadCompany}
                    onChange={(e) => setLeadCompany(e.target.value)}
                    placeholder="Company / Referral source"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={leadValue}
                    onChange={(e) => setLeadValue(e.target.value)}
                    placeholder="Expected Value (₦)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={leadSource}
                    onChange={(e) =>
                      setLeadSource(e.target.value as LeadItem["source"])
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="referral">Referral</option>
                    <option value="inbound">Inbound</option>
                    <option value="ads">Paid Ads</option>
                    <option value="social">Social Media</option>
                    <option value="outbound">Outbound</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#C59B47] text-[#131624] font-bold text-xs py-2"
                  >
                    Save Lead
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5">
              {visibleLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-[#1E2235] truncate">
                        {lead.contactName}
                      </p>
                      <span className="text-[10px] uppercase font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                        {lead.source}
                      </span>
                    </div>
                    {lead.companyName && (
                      <p className="text-[11px] text-slate-500 truncate">
                        {lead.companyName}
                      </p>
                    )}
                    <p className="text-xs font-semibold text-[#9A7428] mt-1">
                      Est. {formatMoney(lead.expectedValue, lead.currency)}
                    </p>
                  </div>

                  <select
                    value={lead.stage}
                    onChange={(e) =>
                      updateLeadStage(lead.id, e.target.value as LeadStage)
                    }
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                      lead.stage === "closed_won"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : lead.stage === "closed_lost"
                        ? "bg-slate-100 text-slate-500 border-slate-200"
                        : "bg-white text-[#1E2235] border-slate-300"
                    }`}
                  >
                    <option value="new">New Lead</option>
                    <option value="contacted">Contacted</option>
                    <option value="proposal">Proposal Sent</option>
                    <option value="closed_won">✓ Closed Won</option>
                    <option value="closed_lost">Closed Lost</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Sales Team Defined Responsibilities (PDF Section 3 & 8) */}
          {!isBusinessOwner && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
              <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-[#9A7428]" />
                Sales Team Defined Responsibilities
              </h2>
              <div className="space-y-2.5">
                {salesTeamRoles.map((sr) => {
                  const person = users.find((u) => u.id === sr.userId);
                  return (
                    <div
                      key={sr.id}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1E2235] inline-flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#9A7428]" />
                          {person?.fullName}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#C59B47]/20 text-[#7D5B18]">
                          {sr.specialty}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1.5 leading-relaxed">
                        {sr.responsibilities}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

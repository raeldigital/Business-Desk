"use client";

import React, { useState } from "react";
import { DollarSign, Lock, Plus, TrendingUp } from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import {
  computeSalesHealth,
  getOrderBalance,
  getOrderPaid,
} from "@/lib/business-health";
import { formatCurrency } from "@/lib/industry-templates";
import type { PaymentEntry } from "@/types/business-desk";

export function DeskMoneyView() {
  const {
    activeBusiness,
    canSeeMoney,
    orders,
    expenses,
    createOrder,
    updateOrderStage,
    addOrderPayment,
    createExpense,
  } = useBusinessDesk();

  const [customerName, setCustomerName] = useState("");
  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [initialPayment, setInitialPayment] = useState("");
  const [method, setMethod] = useState<PaymentEntry["method"]>("transfer");

  const [expCategory, setExpCategory] = useState("Supplies");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expIsDebt, setExpIsDebt] = useState(false);

  const [payOrderId, setPayOrderId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");

  if (!activeBusiness) return null;

  // Blueprint Rule: "Staff see money totals only if the owner allows it."
  if (!canSeeMoney) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-3">
        <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#1E2235]">
          Money Totals Are Restricted
        </h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          The owner of <strong>{activeBusiness.name}</strong> has turned off
          money visibility for staff. Ask the owner to enable it in{" "}
          <em>Team &amp; Rules</em> if you need access.
        </p>
      </div>
    );
  }

  const bizOrders = orders.filter((o) => o.businessId === activeBusiness.id);
  const bizExpenses = expenses.filter((e) => e.businessId === activeBusiness.id);
  const health = computeSalesHealth(
    bizOrders,
    bizExpenses,
    activeBusiness.monthlySalesTarget
  );
  const cur = activeBusiness.currency;

  const bandColor = {
    green: "bg-emerald-600 text-white",
    amber: "bg-amber-500 text-white",
    red: "bg-red-600 text-white",
  }[health.band];

  const handleAddOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(totalAmount);
    if (!customerName.trim() || !description.trim() || total <= 0) return;
    createOrder({
      customerName,
      description,
      totalAmount: total,
      initialPayment: Math.max(0, Number(initialPayment) || 0),
      method,
    });
    setCustomerName("");
    setDescription("");
    setTotalAmount("");
    setInitialPayment("");
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expDesc.trim() || amt <= 0) return;
    createExpense({
      category: expCategory,
      description: expDesc,
      amount: amt,
      isDebt: expIsDebt,
    });
    setExpDesc("");
    setExpAmount("");
    setExpIsDebt(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2235]">
          Sales Health, Orders &amp; Money
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Workflow:{" "}
          <strong>
            {activeBusiness.workflowStages.map((s) => s.label).join(" → ")}
          </strong>
        </p>
      </div>

      {/* Exact Sales Health Formula Banner */}
      <div className="rounded-2xl bg-[#131624] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#DCBA6A]">
            Live Sales Health Formula
          </span>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-4xl font-bold">{health.healthPct}%</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${bandColor}`}>
              {health.label}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-2">
            Collected ({formatCurrency(health.moneyCollected, cur)}) ÷ Expected by
            today ({formatCurrency(health.expectedByNow, cur)} ={" "}
            {Math.round(health.shareOfMonthGone * 100)}% of{" "}
            {formatCurrency(activeBusiness.monthlySalesTarget, cur)} monthly target)
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl bg-white/10 p-3">
            <span className="text-slate-300">Balances</span>
            <p className="font-bold text-amber-300 mt-0.5">
              {formatCurrency(health.outstandingBalances, cur)}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <span className="text-slate-300">Expenses</span>
            <p className="font-bold text-white mt-0.5">
              {formatCurrency(health.totalExpenses, cur)}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <span className="text-slate-300">Debts</span>
            <p className="font-bold text-red-300 mt-0.5">
              {formatCurrency(health.totalDebts, cur)}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <span className="text-slate-300">Cash / Profit</span>
            <p className="font-bold text-emerald-300 mt-0.5">
              {formatCurrency(health.cashAtHand, cur)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Orders & Payments */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleAddOrder}
            className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs"
          >
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#9A7428]" />
              Record New Order &amp; Payment
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Order description *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                min="1"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder={`Total (${cur}) *`}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                value={initialPayment}
                onChange={(e) => setInitialPayment(e.target.value)}
                placeholder="Amount paid today"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentEntry["method"])}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
              >
                <option value="transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="pos">POS</option>
                <option value="online">Online</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-xs"
              >
                <Plus className="w-4 h-4" /> Save Order
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {bizOrders.map((o) => {
              const paid = getOrderPaid(o);
              const bal = getOrderBalance(o);
              return (
                <div
                  key={o.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1E2235]">
                        {o.customerName}
                      </p>
                      <p className="text-xs text-slate-500">{o.description}</p>
                    </div>
                    <select
                      value={o.stageId}
                      onChange={(e) => updateOrderStage(o.id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#1E2235] self-start"
                    >
                      {activeBusiness.workflowStages.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Total</span>
                      <strong>{formatCurrency(o.totalAmount, cur)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Paid</span>
                      <strong className="text-emerald-700">
                        {formatCurrency(paid, cur)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Balance</span>
                      <strong className={bal > 0 ? "text-amber-700" : "text-slate-400"}>
                        {formatCurrency(bal, cur)}
                      </strong>
                    </div>
                  </div>
                  {bal > 0 && (
                    <div>
                      {payOrderId === o.id ? (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="number"
                            value={payAmount}
                            onChange={(e) => setPayAmount(e.target.value)}
                            placeholder={`Max ${bal}`}
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              addOrderPayment(
                                o.id,
                                Number(payAmount) || bal,
                                "transfer"
                              );
                              setPayOrderId(null);
                              setPayAmount("");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                          >
                            Log Payment
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setPayOrderId(o.id);
                            setPayAmount(String(bal));
                          }}
                          className="text-xs font-bold text-[#9A7428] hover:underline"
                        >
                          + Record Balance Payment
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Expenses & Debts */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleAddExpense}
            className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs"
          >
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-red-600" />
              Log Expense or Debt
            </h2>
            <input
              required
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="What was spent / owed? *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
                placeholder="Category"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                required
                type="number"
                min="1"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder={`Amount (${cur})`}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={expIsDebt}
                  onChange={(e) => setExpIsDebt(e.target.checked)}
                  className="accent-red-600"
                />
                Mark as Debt (unpaid)
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1E2235] text-white text-xs font-bold"
              >
                Save Entry
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-[#1E2235]">
              Expenses &amp; Debts Ledger
            </h3>
            {bizExpenses.map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between gap-2 text-xs py-2 border-b border-slate-100 last:border-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#1E2235] truncate">
                    {ex.description}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {ex.category} {ex.isDebt ? "· Debt" : ""}
                  </p>
                </div>
                <strong className={ex.isDebt ? "text-red-600" : "text-slate-800"}>
                  {formatCurrency(ex.amount, cur)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

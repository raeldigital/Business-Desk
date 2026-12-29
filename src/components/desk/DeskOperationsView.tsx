"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  MessageCircle,
  Package,
  Plus,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import { getOrderBalance } from "@/lib/business-health";
import { formatCurrency } from "@/lib/industry-templates";

export function DeskOperationsView() {
  const {
    activeBusiness,
    canSeeMoney,
    stockItems,
    purchases,
    customers,
    orders,
    createStockItem,
    adjustStockQuantity,
    recordPurchase,
    createCustomer,
    updateCustomerFollowUp,
  } = useBusinessDesk();

  // Stock form
  const [stkName, setStkName] = useState("");
  const [stkQty, setStkQty] = useState("10");
  const [stkUnit, setStkUnit] = useState("pcs");
  const [stkReorder, setStkReorder] = useState("5");

  // Purchase form
  const [purDesc, setPurDesc] = useState("");
  const [purQty, setPurQty] = useState("1");
  const [purCost, setPurCost] = useState("");
  const [purStockId, setPurStockId] = useState("");
  const [purReceipt, setPurReceipt] = useState("");

  // Customer form
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custNotes, setCustNotes] = useState("");
  const [custFollowUp, setCustFollowUp] = useState("");

  if (!activeBusiness) return null;

  const cur = activeBusiness.currency;
  const bizStock = stockItems.filter((s) => s.businessId === activeBusiness.id);
  const lowStock = bizStock.filter((s) => s.quantity <= s.reorderLevel);
  const bizPurchases = purchases.filter((p) => p.businessId === activeBusiness.id);
  const bizCustomers = customers.filter((c) => c.businessId === activeBusiness.id);
  const bizOrders = orders.filter((o) => o.businessId === activeBusiness.id);

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stkName.trim()) return;
    createStockItem(stkName, Number(stkQty) || 0, stkUnit, Number(stkReorder) || 0);
    setStkName("");
  };

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purDesc.trim()) return;
    recordPurchase(
      purDesc,
      Number(purQty) || 1,
      Number(purCost) || 0,
      purStockId || undefined,
      purReceipt
    );
    setPurDesc("");
    setPurCost("");
    setPurReceipt("");
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    createCustomer(custName, custPhone, custNotes, custFollowUp);
    setCustName("");
    setCustPhone("");
    setCustNotes("");
    setCustFollowUp("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2235]">
          Stock, Purchasing &amp; Customers
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Track reorder levels, log purchases with receipts, and follow up
          customers on WhatsApp.
        </p>
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-amber-950">
              Low-Stock Alert ({lowStock.length} item{lowStock.length > 1 ? "s" : ""})
            </p>
            <p className="text-amber-800 mt-0.5">
              Reorder needed:{" "}
              {lowStock
                .map((s) => `${s.name} (${s.quantity}/${s.reorderLevel} ${s.unit})`)
                .join(" · ")}
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Stock & Purchasing */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#9A7428]" />
              Stock Levels &amp; Reorder Alerts
            </h2>

            <form onSubmit={handleAddStock} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                required
                value={stkName}
                onChange={(e) => setStkName(e.target.value)}
                placeholder="Item name *"
                className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                value={stkQty}
                onChange={(e) => setStkQty(e.target.value)}
                placeholder="Qty"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                value={stkReorder}
                onChange={(e) => setStkReorder(e.target.value)}
                placeholder="Reorder at"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
              <input
                value={stkUnit}
                onChange={(e) => setStkUnit(e.target.value)}
                placeholder="Unit (pcs/rolls)"
                className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
              <button
                type="submit"
                className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-[#1E2235] text-white text-xs font-bold py-2"
              >
                <Plus className="w-3.5 h-3.5 text-[#DCBA6A]" /> Add Stock Item
              </button>
            </form>

            <div className="space-y-2">
              {bizStock.map((item) => {
                const isLow = item.quantity <= item.reorderLevel;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                      isLow
                        ? "bg-amber-50/70 border-amber-300"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E2235] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Reorder level: {item.reorderLevel} {item.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => adjustStockQuantity(item.id, -1, "Used in job")}
                        className="h-7 w-7 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      >
                        -
                      </button>
                      <span
                        className={`text-xs font-bold min-w-[60px] text-center ${
                          isLow ? "text-amber-800" : "text-[#1E2235]"
                        }`}
                      >
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        onClick={() => adjustStockQuantity(item.id, 1, "Restock")}
                        className="h-7 w-7 rounded-lg bg-[#1E2235] text-[#DCBA6A] text-xs font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleAddPurchase}
            className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs"
          >
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#9A7428]" />
              Record Purchase &amp; Receipt
            </h2>
            <input
              required
              value={purDesc}
              onChange={(e) => setPurDesc(e.target.value)}
              placeholder="What was purchased? *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                value={purQty}
                onChange={(e) => setPurQty(e.target.value)}
                placeholder="Qty"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                required
                type="number"
                min="0"
                value={purCost}
                onChange={(e) => setPurCost(e.target.value)}
                placeholder={`Cost (${cur})`}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                value={purReceipt}
                onChange={(e) => setPurReceipt(e.target.value)}
                placeholder="Receipt #"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <select
                value={purStockId}
                onChange={(e) => setPurStockId(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
              >
                <option value="">Link to stock item (auto-adds qty)</option>
                {bizStock.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#C59B47] text-[#131624] font-bold text-xs"
              >
                Save Purchase
              </button>
            </div>
            {bizPurchases.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                {bizPurchases.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-xs text-slate-600"
                  >
                    <span className="truncate pr-2">
                      {p.description} {p.receiptNote ? `(${p.receiptNote})` : ""}
                    </span>
                    {canSeeMoney && (
                      <strong className="shrink-0 text-[#1E2235]">
                        {formatCurrency(p.totalCost, cur)}
                      </strong>
                    )}
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>

        {/* RIGHT: Customer History & Follow-Ups */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#9A7428]" />
              Customer Directory &amp; Follow-Ups
            </h2>

            <form onSubmit={handleAddCustomer} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Customer full name *"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  required
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  placeholder="Phone / WhatsApp *"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  placeholder="Preferences / notes"
                  className="col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={custFollowUp}
                  onChange={(e) => setCustFollowUp(e.target.value)}
                  className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1E2235] text-white text-xs font-bold"
              >
                + Save Customer
              </button>
            </form>

            <div className="space-y-2.5">
              {bizCustomers.map((c) => {
                const matchedOrders = bizOrders.filter(
                  (o) => o.customerName.toLowerCase() === c.fullName.toLowerCase()
                );
                const balance = matchedOrders.reduce(
                  (sum, o) => sum + getOrderBalance(o),
                  0
                );
                const waUrl = `https://wa.me/${c.phone.replace(
                  /[^0-9]/g,
                  ""
                )}?text=${encodeURIComponent(
                  `Hello ${c.fullName}, checking in from ${activeBusiness.name}!`
                )}`;

                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#1E2235]">{c.fullName}</p>
                        <p className="text-[11px] text-slate-500">
                          {c.phone} · {matchedOrders.length} order(s)
                          {canSeeMoney && balance > 0
                            ? ` · Balance: ${formatCurrency(balance, cur)}`
                            : ""}
                        </p>
                      </div>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Follow Up
                      </a>
                    </div>
                    {c.notes && <p className="text-slate-600">{c.notes}</p>}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] font-semibold text-slate-400">
                        Next follow-up:
                      </span>
                      <input
                        type="date"
                        value={c.followUpDate || ""}
                        onChange={(e) =>
                          updateCustomerFollowUp(c.id, e.target.value)
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

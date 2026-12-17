"use client";

import Link from "next/link";
import { Search, ArrowUpRight, Filter } from "lucide-react";
import type { Invoice, InvoiceStatus } from "@/data/ar-dashboard";

export type StatusFilter = "All" | InvoiceStatus;

const STATUS_FILTERS: StatusFilter[] = [
  "All",
  "Paid – Matched",
  "Pending",
  "Overdue",
];

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  "Paid – Matched": "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  Pending: "bg-purple-50 text-purple-700 ring-purple-200/80",
  Overdue: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const STATUS_DOT: Record<InvoiceStatus, string> = {
  "Paid – Matched": "bg-emerald-500",
  Pending: "bg-purple-500",
  Overdue: "bg-rose-500",
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

interface InvoiceTableProps {
  invoices: Invoice[];
  statusFilter: StatusFilter;
  onStatusFilterChange: (status: StatusFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
}

export function InvoiceTable({
  invoices,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
}: InvoiceTableProps) {
  return (
    <section className="rounded-2xl border border-purple-100/90 bg-white shadow-[0_1px_3px_rgba(109,40,217,0.04)]">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-purple-100/80 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Invoices
          </h2>
          <p className="text-xs text-slate-500">
            Track issued invoices, due dates, and collection statuses
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-52 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search customer or ID..."
              className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
            />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center justify-between gap-2 border-b border-purple-100/60 bg-purple-50/30 px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-3.5 w-3.5 text-purple-500" />
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusFilterChange(status)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-purple-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-purple-100/70 hover:text-purple-700"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"}
        </span>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-purple-100/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="py-3 pl-5 pr-3">Invoice</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Due Date</th>
              <th className="px-3 py-3 text-right">Amount</th>
              <th className="px-3 py-3">Status</th>
              <th className="py-3 pl-3 pr-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-100/60 text-sm">
            {invoices.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-slate-500"
                >
                  No invoices match your current filter.
                </td>
              </tr>
            ) : (
              invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="transition-colors hover:bg-purple-50/40"
                >
                  <td className="whitespace-nowrap py-3.5 pl-5 pr-3">
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      {invoice.id}
                    </span>
                    <p className="text-[11px] text-slate-400">
                      {invoice.transactionId ? (
                        <span className="font-mono text-emerald-600">
                          {invoice.transactionId}
                        </span>
                      ) : (
                        invoice.method
                      )}
                    </p>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-semibold text-purple-700">
                        {invoice.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {invoice.customer}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {invoice.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span className="text-xs font-medium text-slate-700 tabular-nums">
                      {invoice.dueDate}
                    </span>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      Issued {invoice.issueDate}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(invoice.amount)}
                    </span>
                    {invoice.status === "Paid – Matched" && (
                      <p className="text-[11px] font-medium text-emerald-600">
                        ₹0.00 due
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
                        STATUS_STYLES[invoice.status]
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          STATUS_DOT[invoice.status]
                        }`}
                      />
                      {invoice.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                    <Link
                      href={`/pay/${encodeURIComponent(invoice.id)}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-100/70"
                    >
                      View
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

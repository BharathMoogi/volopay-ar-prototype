"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  X,
  Send,
  CheckCircle2,
  ExternalLink,
  FileText,
  IndianRupee,
} from "lucide-react";
import type { Invoice } from "@/data/ar-dashboard";
import {
  formatDisplayDate,
  getInitials,
} from "@/lib/invoice-storage";

export interface NewInvoicePayload {
  customerName: string;
  customerEmail: string;
  invoiceNumber: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  description: string;
}

interface NewInvoiceModalProps {
  isOpen: boolean;
  defaultInvoiceNumber: string;
  onClose: () => void;
  onCreateInvoice: (invoice: Invoice) => void;
}

const DEFAULT_ISSUE_DATE = "2026-12-17";
const DEFAULT_DUE_DATE = "2026-12-31";

export function NewInvoiceModal({
  isOpen,
  defaultInvoiceNumber,
  onClose,
  onCreateInvoice,
}: NewInvoiceModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState(defaultInvoiceNumber);
  const [amount, setAmount] = useState("");
  const [issueDate, setIssueDate] = useState(DEFAULT_ISSUE_DATE);
  const [dueDate, setDueDate] = useState(DEFAULT_DUE_DATE);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [createdInvoice, setCreatedInvoice] = useState<Invoice | null>(null);

  if (!isOpen) return null;

  const resetForm = (nextNumber: string) => {
    setCustomerName("");
    setCustomerEmail("");
    setInvoiceNumber(nextNumber);
    setAmount("");
    setIssueDate(DEFAULT_ISSUE_DATE);
    setDueDate(DEFAULT_DUE_DATE);
    setDescription("");
    setError(null);
    setCreatedInvoice(null);
  };

  const handleClose = () => {
    resetForm(defaultInvoiceNumber);
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    const trimmedNumber = invoiceNumber.trim();
    const parsedAmount = parseFloat(amount);

    if (!trimmedName) {
      setError("Please enter a customer name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid customer email address.");
      return;
    }
    if (!trimmedNumber) {
      setError("Please enter an invoice number.");
      return;
    }
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter an invoice amount greater than ₹0.");
      return;
    }
    if (!issueDate || !dueDate) {
      setError("Please select both issue and due dates.");
      return;
    }
    if (dueDate < issueDate) {
      setError("Due date cannot be earlier than the issue date.");
      return;
    }

    const newInvoice: Invoice = {
      id: trimmedNumber,
      customer: trimmedName,
      initials: getInitials(trimmedName),
      email: trimmedEmail,
      issueDate: formatDisplayDate(issueDate),
      dueDate: formatDisplayDate(dueDate),
      amount: parsedAmount,
      status: "Pending",
      method: "Payment Link",
      description: description.trim() || "Accounts Receivable Invoice",
    };

    onCreateInvoice(newInvoice);
    setCreatedInvoice(newInvoice);
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-invoice-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-2xl shadow-purple-950/10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-100/80 bg-purple-50/40 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-xs">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="new-invoice-title"
                className="text-base font-bold text-slate-900"
              >
                {createdInvoice ? "Invoice Sent" : "New Invoice"}
              </h2>
              <p className="text-xs text-slate-500">
                {createdInvoice
                  ? "Customer payment link is ready"
                  : "Create and send an accounts receivable invoice"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-purple-100/60 hover:text-purple-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {createdInvoice ? (
          <div className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Invoice {createdInvoice.id} created &amp; sent!
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                A payment request has been sent to{" "}
                <span className="font-medium text-slate-800">
                  {createdInvoice.email}
                </span>
                .
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-purple-100 bg-[#f8f7fc] p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Customer</span>
                <span className="font-semibold text-slate-900">
                  {createdInvoice.customer}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Amount Due</span>
                <span className="font-bold text-purple-700 tabular-nums">
                  {formatCurrency(createdInvoice.amount)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Due Date</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {createdInvoice.dueDate}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
              <Link
                href={`/pay/${encodeURIComponent(createdInvoice.id)}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-purple-600/20 transition-colors hover:bg-purple-700"
              >
                <span>Open Customer Payment Page</span>
                <ExternalLink className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center justify-center rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-purple-50"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Customer Name
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Acme Cloud Corp"
                  className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Customer Email
                </label>
                <input
                  id="customer-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="ap@acmecloud.com"
                  className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="invoice-number"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Invoice Number
                </label>
                <input
                  id="invoice-number"
                  type="text"
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] px-3 py-2 font-mono text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
                />
              </div>

              <div>
                <label
                  htmlFor="invoice-amount"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Amount (INR)
                </label>
                <div className="relative">
                  <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="invoice-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="45,000.00"
                    className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] py-2 pl-8 pr-3 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="issue-date"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Issue Date
                </label>
                <input
                  id="issue-date"
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] px-3 py-2 text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
                />
              </div>

              <div>
                <label
                  htmlFor="due-date"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Due Date
                </label>
                <input
                  id="due-date"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-[#f8f7fc] px-3 py-2 text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="invoice-description"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Description
              </label>
              <textarea
                id="invoice-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Q4 Enterprise SaaS Subscription & Onboarding Services"
                className="w-full resize-none rounded-xl border border-purple-100 bg-[#f8f7fc] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/15"
              />
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-purple-100/80 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center justify-center rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-purple-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-purple-600/20 transition-colors hover:bg-purple-700"
              >
                <Send className="h-4 w-4" />
                <span>Create &amp; Send Invoice</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

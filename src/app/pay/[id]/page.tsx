"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Building2,
  ShieldCheck,
  Sparkles,
  FileText,
  Link2,
} from "lucide-react";
import {
  getMergedInvoicesSnapshot,
  getServerInvoicesSnapshot,
  recordSimulatedPayment,
  subscribeInvoices,
} from "@/lib/invoice-storage";

type PaymentMethod = "ACH Bank Transfer" | "Corporate Card" | "Wire Transfer";

const PAYMENT_METHODS: PaymentMethod[] = [
  "ACH Bank Transfer",
  "Corporate Card",
  "Wire Transfer",
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function CustomerPaymentContent() {
  const params = useParams<{ id: string }>();
  const invoiceId = decodeURIComponent(params.id ?? "");

  const invoices = useSyncExternalStore(
    subscribeInvoices,
    getMergedInvoicesSnapshot,
    getServerInvoicesSnapshot
  );
  const invoice = invoices.find((inv) => inv.id === invoiceId) ?? null;

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>("ACH Bank Transfer");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isPaidMatched = invoice?.status === "Paid – Matched";
  const amountDue = isPaidMatched ? 0 : (invoice?.amount ?? 0);
  const amountPaid = isPaidMatched
    ? (invoice?.amountPaid ?? invoice?.amount ?? 0)
    : 0;

  const handlePayNow = () => {
    if (!invoice || isSubmitting || invoice.status === "Paid – Matched") {
      return;
    }
    setIsSubmitting(true);
    recordSimulatedPayment(invoice, selectedMethod);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f7fc] text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-purple-100/80 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-violet-700 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-slate-900">
              Volopay AR
            </span>
            <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-700 ring-1 ring-purple-200/80">
              Customer Portal
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {!invoice ? (
          <div className="rounded-2xl border border-purple-100 bg-white p-8 text-center">
            <p className="text-base font-semibold text-slate-900">
              Invoice not found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              We couldn&apos;t locate invoice{" "}
              <span className="font-mono font-semibold">{invoiceId}</span>.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700"
            >
              Return to Dashboard
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Invoice Summary */}
            <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-[0_1px_3px_rgba(109,40,217,0.04)] lg:col-span-3">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-purple-100/80 pb-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Billed by Acme Technologies
                  </p>
                  <h1 className="mt-1 font-mono text-xl font-bold text-slate-900">
                    {invoice.id}
                  </h1>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                    isPaidMatched
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
                      : invoice.status === "Overdue"
                        ? "bg-rose-50 text-rose-700 ring-rose-200/80"
                        : "bg-purple-50 text-purple-700 ring-purple-200/80"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPaidMatched
                        ? "bg-emerald-500"
                        : invoice.status === "Overdue"
                          ? "bg-rose-500"
                          : "bg-purple-500"
                    }`}
                  />
                  {invoice.status}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f8f7fc] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Billed To
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {invoice.customer}
                  </p>
                  <p className="text-xs text-slate-500">{invoice.email}</p>
                </div>

                <div className="rounded-xl bg-[#f8f7fc] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Dates
                  </p>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums">
                    Issued:{" "}
                    <span className="font-semibold text-slate-900">
                      {invoice.issueDate}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                    Due:{" "}
                    <span className="font-semibold text-slate-900">
                      {invoice.dueDate}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-purple-100/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <FileText className="h-4 w-4 text-purple-600" />
                  <span>Description</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {invoice.description ||
                    "Enterprise SaaS Accounts Receivable Services"}
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-purple-100/80 pt-5">
                {isPaidMatched && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-500">
                      Amount Paid
                    </span>
                    <span className="font-semibold text-emerald-600 tabular-nums">
                      {formatCurrency(amountPaid)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    Amount Due
                  </span>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">
                    {formatCurrency(amountDue)}
                  </span>
                </div>
              </div>
            </section>

            {/* Payment Action Panel */}
            <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-[0_1px_3px_rgba(109,40,217,0.04)] lg:col-span-2">
              {isPaidMatched ? (
                <div className="flex h-full flex-col justify-between">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 text-base font-bold text-slate-900">
                      Paid – Matched
                    </h2>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-[11px] font-semibold text-purple-700 ring-1 ring-purple-200/70">
                      <Link2 className="h-3.5 w-3.5" />
                      Automatically matched to Invoice {invoice.id}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2.5 rounded-xl border border-purple-100 bg-[#f8f7fc] p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Transaction ID</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {invoice.transactionId ?? "TXN-VP-MATCHED"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Amount Paid</span>
                      <span className="font-bold text-emerald-600 tabular-nums">
                        {formatCurrency(amountPaid)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Amount Due</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Payment Method</span>
                      <span className="font-medium text-slate-800">
                        {invoice.method}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <Link
                      href="/"
                      className="inline-flex w-full items-center justify-center rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
                    >
                      Return to Dashboard
                    </Link>
                    <p className="mt-2.5 text-center text-[11px] text-slate-400">
                      Simulated demo payment • Duplicate payments disabled
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col">
                  <h2 className="text-base font-bold text-slate-900">
                    Complete Payment
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Select your preferred payment method
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const active = selectedMethod === method;
                      const Icon =
                        method === "Corporate Card" ? CreditCard : Building2;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setSelectedMethod(method)}
                          className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs font-semibold transition-all ${
                            active
                              ? "border-purple-500 bg-purple-50/70 text-purple-900 ring-2 ring-purple-500/15"
                              : "border-purple-100 bg-white text-slate-700 hover:bg-purple-50/40"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 ${
                              active ? "text-purple-600" : "text-slate-400"
                            }`}
                          />
                          <span>{method}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handlePayNow}
                    className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-purple-600/20 transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Pay {formatCurrency(amountDue)}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-purple-500" />
                    <span>Simulated demo payment • Volopay AR</span>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CustomerPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8f7fc] text-sm text-slate-500">
          Loading payment portal...
        </div>
      }
    >
      <CustomerPaymentContent />
    </Suspense>
  );
}

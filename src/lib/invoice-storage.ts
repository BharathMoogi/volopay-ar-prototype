import {
  INVOICES,
  PAYMENT_ACTIVITY,
  type Invoice,
  type PaymentActivityItem,
  type SummaryMetric,
} from "@/data/ar-dashboard";

const CUSTOM_INVOICES_KEY = "volopay_ar_custom_invoices";
const PAYMENTS_KEY = "volopay_ar_payments";
const ACTIVITIES_KEY = "volopay_ar_activities";
const STORAGE_EVENT = "volopay-ar-storage";
const CURRENT_MONTH_PREFIX = "2026-12";

export interface PaymentRecord {
  invoiceId: string;
  transactionId: string;
  amountPaid: number;
  method: string;
  customer: string;
  timestamp: string;
  paidAt: string; // YYYY-MM-DD
}

export interface FinancialSummary {
  totalReceivables: number;
  unpaidCount: number;
  collectedMtd: number;
  collectionTarget: number;
  collectionRatePct: number;
  overdueBalance: number;
  overdueCount: number;
  metrics: SummaryMetric[];
}

const INITIAL_PAYMENT_RECORDS: Record<string, PaymentRecord> = {
  "INV-2026-084": {
    invoiceId: "INV-2026-084",
    transactionId: "TXN-VP-840219",
    amountPaid: 24500.0,
    method: "ACH Transfer",
    customer: "Linear Labs Inc.",
    timestamp: "18 mins ago",
    paidAt: "2026-12-17",
  },
  "INV-2026-081": {
    invoiceId: "INV-2026-081",
    transactionId: "TXN-VP-810942",
    amountPaid: 31400.0,
    method: "ACH Transfer",
    customer: "Notion Workspace",
    timestamp: "2 hours ago",
    paidAt: "2026-12-17",
  },
  "INV-2026-078": {
    invoiceId: "INV-2026-078",
    transactionId: "TXN-VP-780315",
    amountPaid: 21250.0,
    method: "Corporate Card",
    customer: "Retool Cloud",
    timestamp: "Yesterday, 4:15 PM",
    paidAt: "2026-12-16",
  },
};

let cachedInvoicesKey = "";
let cachedInvoicesSnapshot: Invoice[] = INVOICES;

let cachedPaymentsKey = "";
let cachedPaymentsSnapshot: Record<string, PaymentRecord> =
  INITIAL_PAYMENT_RECORDS;

let cachedActivitiesKey = "";
let cachedActivitiesSnapshot: PaymentActivityItem[] = PAYMENT_ACTIVITY;

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getNextInvoiceNumber(existing: Invoice[]): string {
  let maxNum = 84;
  for (const inv of existing) {
    const match = inv.id.match(/INV-\d{4}-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `INV-2026-${String(maxNum + 1).padStart(3, "0")}`;
}

export function generateTransactionId(): string {
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TXN-VP-${randomPart}`;
}

export function loadCustomInvoices(): Invoice[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_INVOICES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadPaymentRecords(): Record<string, PaymentRecord> {
  if (typeof window === "undefined") return INITIAL_PAYMENT_RECORDS;
  try {
    const raw = window.localStorage.getItem(PAYMENTS_KEY);
    if (!raw) return INITIAL_PAYMENT_RECORDS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return INITIAL_PAYMENT_RECORDS;
    const merged: Record<string, PaymentRecord> = {
      ...INITIAL_PAYMENT_RECORDS,
    };
    for (const [key, val] of Object.entries(parsed)) {
      if (val && typeof val === "object") {
        const rec = val as Partial<PaymentRecord>;
        if (rec.invoiceId && rec.transactionId) {
          merged[key] = {
            invoiceId: rec.invoiceId,
            transactionId: rec.transactionId,
            amountPaid: Number(rec.amountPaid) || 0,
            method: rec.method ?? "Payment Link",
            customer: rec.customer ?? "",
            timestamp: rec.timestamp ?? "Just now",
            paidAt: rec.paidAt ?? `${CURRENT_MONTH_PREFIX}-17`,
          };
        }
      }
    }
    return merged;
  } catch {
    return INITIAL_PAYMENT_RECORDS;
  }
}

export function loadCustomActivities(): PaymentActivityItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ACTIVITIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function notifyStorageChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }
}

function prependActivity(item: PaymentActivityItem): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadCustomActivities();
    const deduped = current.filter((existing) => existing.id !== item.id);
    window.localStorage.setItem(
      ACTIVITIES_KEY,
      JSON.stringify([item, ...deduped])
    );
  } catch {
    // Ignore storage errors
  }
}

export function saveCustomInvoice(invoice: Invoice): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadCustomInvoices().filter((i) => i.id !== invoice.id);
    window.localStorage.setItem(
      CUSTOM_INVOICES_KEY,
      JSON.stringify([invoice, ...current])
    );
    prependActivity({
      id: `act-inv-${invoice.id}`,
      type: "viewed",
      title: "Invoice created & sent",
      customer: invoice.customer,
      invoiceId: invoice.id,
      method: "Payment Link",
      timestamp: "Just now",
    });
    notifyStorageChange();
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function recordSimulatedPayment(
  invoice: Invoice,
  method: string
): PaymentRecord {
  const existingPayments = loadPaymentRecords();
  const existing = existingPayments[invoice.id];
  if (existing) {
    return existing;
  }

  const record: PaymentRecord = {
    invoiceId: invoice.id,
    transactionId: generateTransactionId(),
    amountPaid: invoice.amount,
    method,
    customer: invoice.customer,
    timestamp: "Just now",
    paidAt: "2026-12-17",
  };

  if (typeof window !== "undefined") {
    try {
      const updatedPayments = {
        ...existingPayments,
        [invoice.id]: record,
      };
      window.localStorage.setItem(
        PAYMENTS_KEY,
        JSON.stringify(updatedPayments)
      );

      const custom = loadCustomInvoices();
      const updatedCustom = custom.map((inv) =>
        inv.id === invoice.id
          ? {
              ...inv,
              status: "Paid – Matched" as const,
              method,
              transactionId: record.transactionId,
              amountPaid: record.amountPaid,
            }
          : inv
      );
      window.localStorage.setItem(
        CUSTOM_INVOICES_KEY,
        JSON.stringify(updatedCustom)
      );

      prependActivity({
        id: `act-pay-${record.invoiceId}`,
        type: "payment",
        title: `Paid – Matched (${record.transactionId})`,
        customer: invoice.customer,
        invoiceId: invoice.id,
        method,
        amount: record.amountPaid,
        transactionId: record.transactionId,
        timestamp: "Just now",
      });

      notifyStorageChange();
    } catch {
      // Ignore storage errors
    }
  }

  return record;
}

export function subscribeInvoices(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

export function getServerInvoicesSnapshot(): Invoice[] {
  return INVOICES;
}

export function getMergedInvoicesSnapshot(): Invoice[] {
  if (typeof window === "undefined") return INVOICES;
  const rawCustom = window.localStorage.getItem(CUSTOM_INVOICES_KEY) ?? "";
  const rawPayments = window.localStorage.getItem(PAYMENTS_KEY) ?? "";
  const nextKey = `${rawCustom}::${rawPayments}`;

  if (nextKey === cachedInvoicesKey) {
    return cachedInvoicesSnapshot;
  }

  const custom = loadCustomInvoices();
  const payments = loadPaymentRecords();
  const seenIds = new Set<string>();
  const combined: Invoice[] = [];

  for (const inv of [...custom, ...INVOICES]) {
    if (seenIds.has(inv.id)) continue;
    seenIds.add(inv.id);
    const payment = payments[inv.id];
    const hasMatchedPayment = Boolean(
      payment && payment.transactionId && payment.amountPaid > 0
    );
    if (hasMatchedPayment) {
      combined.push({
        ...inv,
        status: "Paid – Matched",
        method: payment.method,
        transactionId: payment.transactionId,
        amountPaid: payment.amountPaid,
      });
    } else {
      // Never show Paid / Paid – Matched without a corresponding matched payment record
      const safeStatus =
        inv.status === "Overdue" ? ("Overdue" as const) : ("Pending" as const);
      combined.push({
        ...inv,
        status: safeStatus,
        transactionId: undefined,
        amountPaid: undefined,
      });
    }
  }

  cachedInvoicesKey = nextKey;
  cachedInvoicesSnapshot = combined;
  return cachedInvoicesSnapshot;
}

export function getServerPaymentsSnapshot(): Record<string, PaymentRecord> {
  return INITIAL_PAYMENT_RECORDS;
}

export function getMergedPaymentsSnapshot(): Record<string, PaymentRecord> {
  if (typeof window === "undefined") return INITIAL_PAYMENT_RECORDS;
  const rawPayments = window.localStorage.getItem(PAYMENTS_KEY) ?? "";
  if (rawPayments === cachedPaymentsKey) {
    return cachedPaymentsSnapshot;
  }
  cachedPaymentsKey = rawPayments;
  cachedPaymentsSnapshot = loadPaymentRecords();
  return cachedPaymentsSnapshot;
}

export function getServerActivitiesSnapshot(): PaymentActivityItem[] {
  return PAYMENT_ACTIVITY;
}

export function getMergedActivitiesSnapshot(): PaymentActivityItem[] {
  if (typeof window === "undefined") return PAYMENT_ACTIVITY;
  const rawActivities = window.localStorage.getItem(ACTIVITIES_KEY) ?? "";

  if (rawActivities === cachedActivitiesKey) {
    return cachedActivitiesSnapshot;
  }

  const custom = loadCustomActivities();
  cachedActivitiesKey = rawActivities;
  cachedActivitiesSnapshot = [...custom, ...PAYMENT_ACTIVITY];
  return cachedActivitiesSnapshot;
}

export function computeFinancialSummary(
  invoices: Invoice[],
  payments: Record<string, PaymentRecord>
): FinancialSummary {
  let totalReceivables = 0;
  let unpaidCount = 0;
  let overdueBalance = 0;
  let overdueCount = 0;

  for (const inv of invoices) {
    if (inv.status !== "Paid – Matched") {
      const outstanding = Math.max(0, inv.amount - (inv.amountPaid ?? 0));
      totalReceivables += outstanding;
      unpaidCount += 1;
      if (inv.status === "Overdue") {
        overdueBalance += outstanding;
        overdueCount += 1;
      }
    }
  }

  // Deduplicate transactions by transactionId and invoiceId, and filter to current month
  const seenTxnIds = new Set<string>();
  const seenInvoiceIds = new Set<string>();
  let collectedMtd = 0;

  for (const record of Object.values(payments)) {
    if (!record || !record.transactionId || !record.invoiceId) continue;
    if (
      seenTxnIds.has(record.transactionId) ||
      seenInvoiceIds.has(record.invoiceId)
    ) {
      continue;
    }
    const paidAt = record.paidAt ?? CURRENT_MONTH_PREFIX;
    if (!paidAt.startsWith(CURRENT_MONTH_PREFIX)) {
      continue;
    }
    seenTxnIds.add(record.transactionId);
    seenInvoiceIds.add(record.invoiceId);
    collectedMtd += record.amountPaid;
  }

  const collectionTarget = collectedMtd + totalReceivables;
  const collectionRatePct =
    collectionTarget > 0
      ? Math.min(100, (collectedMtd / collectionTarget) * 100)
      : 0;

  const metrics: SummaryMetric[] = [
    {
      id: "total-receivables",
      label: "Total Receivables",
      value: formatCurrency(totalReceivables),
      change: `${unpaidCount} unpaid`,
      trend: "up",
      subtitle: `Across ${unpaidCount} unpaid ${unpaidCount === 1 ? "invoice" : "invoices"}`,
    },
    {
      id: "collected-mtd",
      label: "Collected (MTD)",
      value: formatCurrency(collectedMtd),
      change: `${collectionRatePct.toFixed(1)}%`,
      trend: "up",
      subtitle: `Of ${formatCurrency(collectionTarget)} monthly target`,
    },
    {
      id: "overdue-balance",
      label: "Overdue Balance",
      value: formatCurrency(overdueBalance),
      change: `${overdueCount} ${overdueCount === 1 ? "invoice" : "invoices"}`,
      trend: overdueCount > 0 ? "down" : "up",
      subtitle:
        overdueCount > 0
          ? `${overdueCount} ${overdueCount === 1 ? "invoice" : "invoices"} past due`
          : "All overdue invoices settled",
    },
    {
      id: "avg-dso",
      label: "Avg. Days to Pay",
      value: "14.2 days",
      change: "-2.1 days",
      trend: "up",
      subtitle: "Faster than 16.3d benchmark",
    },
  ];

  return {
    totalReceivables,
    unpaidCount,
    collectedMtd,
    collectionTarget,
    collectionRatePct,
    overdueBalance,
    overdueCount,
    metrics,
  };
}

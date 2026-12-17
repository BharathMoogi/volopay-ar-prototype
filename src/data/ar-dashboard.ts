export type InvoiceStatus = "Paid – Matched" | "Pending" | "Overdue";

export interface Invoice {
  id: string;
  customer: string;
  initials: string;
  email: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
  method: string;
  description?: string;
  transactionId?: string;
  amountPaid?: number;
}

export type ActivityType = "payment" | "reminder" | "partial" | "viewed";

export interface PaymentActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  customer: string;
  invoiceId: string;
  method: string;
  amount?: number;
  timestamp: string;
  transactionId?: string;
}

export interface SummaryMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  subtitle: string;
}

export const SUMMARY_METRICS: SummaryMetric[] = [
  {
    id: "total-receivables",
    label: "Total Receivables",
    value: "₹51,600.00",
    change: "4 unpaid",
    trend: "up",
    subtitle: "Across 4 unpaid invoices",
  },
  {
    id: "collected-mtd",
    label: "Collected (MTD)",
    value: "₹77,150.00",
    change: "59.9%",
    trend: "up",
    subtitle: "Of ₹1,28,750.00 monthly target",
  },
  {
    id: "overdue-balance",
    label: "Overdue Balance",
    value: "₹18,450.00",
    change: "2 invoices",
    trend: "down",
    subtitle: "2 invoices past due",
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

export const INVOICES: Invoice[] = [
  {
    id: "INV-2026-084",
    customer: "Linear Labs Inc.",
    initials: "LL",
    email: "ap@linearlabs.io",
    issueDate: "Dec 02, 2026",
    dueDate: "Dec 16, 2026",
    amount: 24500.0,
    status: "Paid – Matched",
    method: "ACH Transfer",
    transactionId: "TXN-VP-840219",
    amountPaid: 24500.0,
  },
  {
    id: "INV-2026-083",
    customer: "Vercel Enterprise",
    initials: "VE",
    email: "billing@vercel-ent.com",
    issueDate: "Dec 04, 2026",
    dueDate: "Dec 19, 2026",
    amount: 18200.0,
    status: "Pending",
    method: "Wire Transfer",
  },
  {
    id: "INV-2026-082",
    customer: "Raycast Systems",
    initials: "RS",
    email: "finance@raycast.dev",
    issueDate: "Nov 18, 2026",
    dueDate: "Dec 03, 2026",
    amount: 9650.0,
    status: "Overdue",
    method: "Corporate Card",
  },
  {
    id: "INV-2026-081",
    customer: "Notion Workspace",
    initials: "NW",
    email: "accounts@notionhq.co",
    issueDate: "Dec 06, 2026",
    dueDate: "Dec 21, 2026",
    amount: 31400.0,
    status: "Paid – Matched",
    method: "ACH Transfer",
    transactionId: "TXN-VP-810942",
    amountPaid: 31400.0,
  },
  {
    id: "INV-2026-080",
    customer: "Figma Design Co.",
    initials: "FD",
    email: "payables@figmaco.com",
    issueDate: "Nov 22, 2026",
    dueDate: "Dec 07, 2026",
    amount: 8800.0,
    status: "Overdue",
    method: "Wire Transfer",
  },
  {
    id: "INV-2026-079",
    customer: "Loom Technologies",
    initials: "LT",
    email: "billing@loomtech.io",
    issueDate: "Dec 09, 2026",
    dueDate: "Dec 24, 2026",
    amount: 14950.0,
    status: "Pending",
    method: "ACH Transfer",
  },
  {
    id: "INV-2026-078",
    customer: "Retool Cloud",
    initials: "RC",
    email: "finance@retoolcloud.com",
    issueDate: "Dec 01, 2026",
    dueDate: "Dec 15, 2026",
    amount: 21250.0,
    status: "Paid – Matched",
    method: "Corporate Card",
    transactionId: "TXN-VP-780315",
    amountPaid: 21250.0,
  },
];

export const PAYMENT_ACTIVITY: PaymentActivityItem[] = [
  {
    id: "act-1",
    type: "payment",
    title: "Payment received",
    customer: "Linear Labs Inc.",
    invoiceId: "INV-2026-084",
    method: "ACH Transfer",
    amount: 24500.0,
    timestamp: "18 mins ago",
  },
  {
    id: "act-2",
    type: "payment",
    title: "Payment received",
    customer: "Notion Workspace",
    invoiceId: "INV-2026-081",
    method: "ACH Transfer",
    amount: 31400.0,
    timestamp: "2 hours ago",
  },
  {
    id: "act-3",
    type: "reminder",
    title: "Auto-reminder sent",
    customer: "Raycast Systems",
    invoiceId: "INV-2026-082",
    method: "Email + Slack",
    timestamp: "5 hours ago",
  },
  {
    id: "act-4",
    type: "partial",
    title: "Wire settled",
    customer: "Retool Cloud",
    invoiceId: "INV-2026-078",
    method: "Corporate Card",
    amount: 21250.0,
    timestamp: "Yesterday, 4:15 PM",
  },
  {
    id: "act-5",
    type: "viewed",
    title: "Invoice viewed by AP",
    customer: "Vercel Enterprise",
    invoiceId: "INV-2026-083",
    method: "Portal Link",
    timestamp: "Yesterday, 11:40 AM",
  },
  {
    id: "act-6",
    type: "reminder",
    title: "Escalation notice sent",
    customer: "Figma Design Co.",
    invoiceId: "INV-2026-080",
    method: "Automated Rule",
    timestamp: "Dec 14, 9:00 AM",
  },
];

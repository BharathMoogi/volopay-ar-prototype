"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Menu, Plus, Calendar, Bell } from "lucide-react";
import { Sidebar, type NavId } from "@/components/Sidebar";
import { SummaryCards } from "@/components/SummaryCards";
import { InvoiceTable, type StatusFilter } from "@/components/InvoiceTable";
import { PaymentActivity } from "@/components/PaymentActivity";
import { NewInvoiceModal } from "@/components/NewInvoiceModal";
import { type Invoice } from "@/data/ar-dashboard";
import {
  computeFinancialSummary,
  getMergedActivitiesSnapshot,
  getMergedInvoicesSnapshot,
  getMergedPaymentsSnapshot,
  getNextInvoiceNumber,
  getServerActivitiesSnapshot,
  getServerInvoicesSnapshot,
  getServerPaymentsSnapshot,
  saveCustomInvoice,
  subscribeInvoices,
} from "@/lib/invoice-storage";

export function DashboardClient() {
  const [activeNav, setActiveNav] = useState<NavId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const invoices = useSyncExternalStore(
    subscribeInvoices,
    getMergedInvoicesSnapshot,
    getServerInvoicesSnapshot
  );
  const payments = useSyncExternalStore(
    subscribeInvoices,
    getMergedPaymentsSnapshot,
    getServerPaymentsSnapshot
  );
  const activities = useSyncExternalStore(
    subscribeInvoices,
    getMergedActivitiesSnapshot,
    getServerActivitiesSnapshot
  );
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);

  const nextInvoiceNumber = useMemo(
    () => getNextInvoiceNumber(invoices),
    [invoices]
  );

  const financialSummary = useMemo(
    () => computeFinancialSummary(invoices, payments),
    [invoices, payments]
  );

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesStatus =
        statusFilter === "All" || inv.status === statusFilter;
      const matchesQuery =
        query.length === 0 ||
        inv.customer.toLowerCase().includes(query) ||
        inv.id.toLowerCase().includes(query) ||
        inv.email.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, statusFilter, searchQuery]);

  const handleCreateInvoice = (newInvoice: Invoice) => {
    saveCustomInvoice(newInvoice);
  };

  return (
    <div className="min-h-screen bg-[#f8f7fc] text-slate-900">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-purple-100/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex items-center justify-center rounded-xl border border-purple-100 bg-white p-2 text-slate-600 hover:bg-purple-50 hover:text-purple-700 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Accounts Receivable
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Monitor open receivables, invoice statuses, and recent
                  collections
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-1.5 rounded-xl border border-purple-100 bg-purple-50/60 px-3 py-1.5 text-xs font-medium text-purple-700 sm:inline-flex">
                <Calendar className="h-3.5 w-3.5" />
                Dec 1 – Dec 17, 2026
              </span>

              <button
                type="button"
                aria-label="Notifications"
                className="relative rounded-xl border border-purple-100 bg-white p-2 text-slate-500 transition-colors hover:bg-purple-50 hover:text-purple-700"
              >
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-purple-600 ring-2 ring-white" />
              </button>

              <button
                type="button"
                onClick={() => setIsNewInvoiceOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-purple-600/20 transition-colors hover:bg-purple-700"
              >
                <Plus className="h-4 w-4" />
                <span>New Invoice</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <SummaryCards metrics={financialSummary.metrics} />

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <InvoiceTable
                invoices={filteredInvoices}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
              />
            </div>

            <div className="xl:col-span-1">
              <PaymentActivity
                activities={activities}
                collectedMtd={financialSummary.collectedMtd}
                collectionTarget={financialSummary.collectionTarget}
                collectionRatePct={financialSummary.collectionRatePct}
              />
            </div>
          </div>
        </main>
      </div>

      <NewInvoiceModal
        key={isNewInvoiceOpen ? "open" : "closed"}
        isOpen={isNewInvoiceOpen}
        defaultInvoiceNumber={nextInvoiceNumber}
        onClose={() => setIsNewInvoiceOpen(false)}
        onCreateInvoice={handleCreateInvoice}
      />
    </div>
  );
}

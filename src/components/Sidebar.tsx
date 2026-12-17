"use client";

import {
  LayoutDashboard,
  FileText,
  Users,
  CreditCard,
  BarChart3,
  BellRing,
  Settings,
  X,
  Sparkles,
} from "lucide-react";

export type NavId =
  | "dashboard"
  | "invoices"
  | "customers"
  | "payments"
  | "aging"
  | "reminders"
  | "settings";

interface NavItem {
  id: NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "invoices", label: "Invoices", icon: FileText, badge: "34" },
  { id: "customers", label: "Customers", icon: Users },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "aging", label: "Aging Report", icon: BarChart3 },
  { id: "reminders", label: "Reminders", icon: BellRing, badge: "4" },
  { id: "settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  activeNav: NavId;
  onSelectNav: (id: NavId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-purple-100/80">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-purple-100/70">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-violet-700 text-white shadow-sm shadow-purple-600/25">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-slate-900">
                Volopay AR
              </span>
              <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-700 ring-1 ring-purple-200/80">
                Demo
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Accounts Receivable
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-purple-50 hover:text-purple-700 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Receivables
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                onCloseMobile();
              }}
              className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-purple-600 text-white shadow-sm shadow-purple-600/20"
                  : "text-slate-600 hover:bg-purple-50/80 hover:text-purple-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4.5 w-4.5 transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-slate-400 group-hover:text-purple-600"
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-purple-50 text-purple-700"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Workspace footer */}
      <div className="border-t border-purple-100/70 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-purple-50/70 p-2.5 ring-1 ring-purple-100">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-semibold text-white">
            AC
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900">
              Acme Technologies
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Treasury • INR (₹)
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

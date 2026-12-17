import {
  ArrowDownLeft,
  Bell,
  Eye,
  CheckCircle2,
} from "lucide-react";
import type { ActivityType, PaymentActivityItem } from "@/data/ar-dashboard";

const ACTIVITY_META: Record<
  ActivityType,
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    text: string;
  }
> = {
  payment: {
    icon: ArrowDownLeft,
    bg: "bg-emerald-50 ring-emerald-200/70",
    text: "text-emerald-600",
  },
  reminder: {
    icon: Bell,
    bg: "bg-amber-50 ring-amber-200/70",
    text: "text-amber-600",
  },
  partial: {
    icon: CheckCircle2,
    bg: "bg-purple-50 ring-purple-200/70",
    text: "text-purple-600",
  },
  viewed: {
    icon: Eye,
    bg: "bg-slate-100 ring-slate-200/80",
    text: "text-slate-600",
  },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

interface PaymentActivityProps {
  activities: PaymentActivityItem[];
  collectedMtd: number;
  collectionTarget: number;
  collectionRatePct: number;
}

export function PaymentActivity({
  activities,
  collectedMtd,
  collectionTarget,
  collectionRatePct,
}: PaymentActivityProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-purple-100/90 bg-white shadow-[0_1px_3px_rgba(109,40,217,0.04)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-purple-100/80 p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Payment Activity
          </h2>
          <p className="text-xs text-slate-500">
            Real-time collections &amp; reminders
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-700 ring-1 ring-purple-200/70">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-600" />
          Live feed
        </span>
      </div>

      {/* Monthly Collection Progress */}
      <div className="border-b border-purple-100/70 bg-purple-50/40 px-5 py-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">
            Monthly Collection Target
          </span>
          <span className="font-semibold text-purple-700 tabular-nums">
            {collectionRatePct.toFixed(1)}% collected
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-purple-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-violet-500 transition-all duration-300"
            style={{ width: `${Math.min(100, collectionRatePct).toFixed(1)}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
          <span>{formatCurrency(collectedMtd)} received</span>
          <span>{formatCurrency(collectionTarget)} goal</span>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="divide-y divide-purple-100/60 px-5 py-2">
        {activities.map((item) => {
          const meta = ACTIVITY_META[item.type];
          const Icon = meta.icon;

          return (
            <div key={item.id} className="flex items-start gap-3 py-3.5">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.bg} ${meta.text}`}
              >
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">
                    {item.title}
                  </p>
                  {item.amount !== undefined && (
                    <span className="shrink-0 text-xs font-bold text-emerald-600 tabular-nums">
                      +{formatCurrency(item.amount)}
                    </span>
                  )}
                </div>

                <p className="mt-0.5 truncate text-xs text-slate-600">
                  {item.customer}{" "}
                  <span className="font-mono text-[11px] text-slate-400">
                    • {item.invoiceId}
                  </span>
                </p>

                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <span>{item.method}</span>
                  <span>•</span>
                  <span>{item.timestamp}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

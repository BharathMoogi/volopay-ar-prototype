import {
  Wallet,
  CheckCircle2,
  AlertCircle,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import type { SummaryMetric } from "@/data/ar-dashboard";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "total-receivables": Wallet,
  "collected-mtd": CheckCircle2,
  "overdue-balance": AlertCircle,
  "avg-dso": Clock,
};

interface SummaryCardsProps {
  metrics: SummaryMetric[];
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
  return (
    <section
      aria-label="Accounts receivable summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => {
        const Icon = ICON_MAP[metric.id] ?? Wallet;
        const isOverdue = metric.id === "overdue-balance";

        return (
          <div
            key={metric.id}
            className="group rounded-2xl border border-purple-100/90 bg-white p-5 shadow-[0_1px_3px_rgba(109,40,217,0.04)] transition-all hover:border-purple-200 hover:shadow-[0_6px_20px_rgba(109,40,217,0.07)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 ring-1 ring-purple-100 transition-colors group-hover:bg-purple-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                  isOverdue
                    ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70"
                    : "bg-purple-50 text-purple-700 ring-1 ring-purple-200/70"
                }`}
              >
                {metric.trend === "up" ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {metric.change}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500">
                {metric.label}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">{metric.subtitle}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

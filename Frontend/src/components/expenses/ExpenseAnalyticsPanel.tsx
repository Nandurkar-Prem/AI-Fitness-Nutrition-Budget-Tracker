import { AlertTriangle, TrendingUp } from "lucide-react";

import { formatCurrency } from "../types/budget.types";
import {
  EXPENSE_CATEGORY_LABELS,
  type BudgetExpenseSummaryResponse,
  type CategoryExpenseSummaryResponse,
  type MonthlyExpenseSummaryResponse,
  type MonthlySpendingTrendResponse,
} from "../types/expense.types";

interface ExpenseAnalyticsPanelProps {
  year: number;
  month: number;
  currency: string;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onCurrencyChange: (currency: string) => void;
  monthlySummary?: MonthlyExpenseSummaryResponse;
  categorySummaries: CategoryExpenseSummaryResponse[];
  trends: MonthlySpendingTrendResponse[];
  budgetSummary?: BudgetExpenseSummaryResponse;
  isLoading: boolean;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function ExpenseAnalyticsPanel({
  year,
  month,
  currency,
  onYearChange,
  onMonthChange,
  onCurrencyChange,
  monthlySummary,
  categorySummaries,
  trends,
  budgetSummary,
  isLoading,
}: ExpenseAnalyticsPanelProps) {
  const maxTrendAmount = trends.reduce(
    (max, item) => Math.max(max, Number(item.totalAmount || 0)),
    0
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Expense Analytics
          </h2>
          <p className="text-sm text-slate-400">
            Server-aggregated monthly totals, category share, and annual
            trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={month}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            aria-label="Analytics month"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          >
            {MONTH_NAMES.map((label, idx) => (
              <option key={label} value={idx + 1}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            aria-label="Analytics year"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <input
            type="text"
            maxLength={3}
            value={currency}
            onChange={(e) =>
              onCurrencyChange(e.target.value.toUpperCase() || "INR")
            }
            aria-label="Analytics currency"
            className="w-20 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm uppercase text-white"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Monthly Spend
              </p>
              <p className="mt-2 text-2xl font-bold text-white">
                {formatCurrency(
                  monthlySummary?.totalExpenses ?? 0,
                  monthlySummary?.currency ?? currency
                )}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {MONTH_NAMES[month - 1]} {year}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Transactions
              </p>
              <p className="mt-2 text-2xl font-bold text-white">
                {monthlySummary?.totalTransactions ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Logged in selected period
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Average Expense
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-400">
                {formatCurrency(
                  monthlySummary?.averageExpense ?? 0,
                  monthlySummary?.currency ?? currency
                )}
              </p>
              <p className="mt-1 text-xs text-slate-400">Per transaction</p>
            </div>
          </div>

          {budgetSummary && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-white">
                      Budget Utilization — {budgetSummary.budgetName}
                    </h3>
                    {budgetSummary.exceeded && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Exceeded
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {budgetSummary.startDate} → {budgetSummary.endDate}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <span className="font-semibold text-white">
                    {formatCurrency(
                      budgetSummary.totalSpent,
                      budgetSummary.currency
                    )}
                  </span>
                  <span className="text-slate-400">
                    {" "}
                    /{" "}
                    {formatCurrency(
                      budgetSummary.totalBudget,
                      budgetSummary.currency
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    budgetSummary.exceeded
                      ? "bg-rose-500"
                      : Number(budgetSummary.utilizationPercentage) >= 75
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      Math.max(Number(budgetSummary.utilizationPercentage || 0), 0),
                      100
                    )}%`,
                  }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>
                  {Number(budgetSummary.utilizationPercentage || 0).toFixed(1)}%
                  utilized
                </span>
                <span>
                  Remaining:{" "}
                  {formatCurrency(
                    budgetSummary.remainingAmount,
                    budgetSummary.currency
                  )}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <h3 className="mb-4 text-base font-semibold text-white">
                Category Breakdown
              </h3>
              {categorySummaries.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  No category spending recorded for {MONTH_NAMES[month - 1]}{" "}
                  {year}.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {categorySummaries.map((item) => {
                    const pct = Math.min(
                      Math.max(Number(item.percentage || 0), 0),
                      100
                    );
                    return (
                      <div key={item.category}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-200">
                            {EXPENSE_CATEGORY_LABELS[item.category]}
                          </span>
                          <span className="text-slate-300">
                            {formatCurrency(item.totalAmount, item.currency)}{" "}
                            <span className="text-xs text-slate-500">
                              ({pct.toFixed(1)}% · {item.transactionCount})
                            </span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <h3 className="text-base font-semibold text-white">
                  Monthly Trends ({year})
                </h3>
              </div>

              {trends.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  No trend data available for {year}.
                </p>
              ) : (
                <div className="flex h-48 items-end gap-2 pt-4">
                  {trends.map((point) => {
                    const amount = Number(point.totalAmount || 0);
                    const heightPct =
                      maxTrendAmount > 0 ? (amount / maxTrendAmount) * 100 : 0;
                    const label = MONTH_NAMES[(point.month || 1) - 1] ?? point.month;

                    return (
                      <div
                        key={`${point.year}-${point.month}`}
                        className="flex flex-1 flex-col items-center gap-1.5"
                      >
                        <div className="flex h-36 w-full items-end justify-center">
                          <div
                            title={`${label}: ${formatCurrency(amount, point.currency)} (${point.transactionCount} txns)`}
                            className="w-full max-w-7 rounded-t-lg bg-emerald-500/80 transition hover:bg-emerald-400"
                            style={{
                              height: `${Math.max(heightPct, amount > 0 ? 8 : 2)}%`,
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
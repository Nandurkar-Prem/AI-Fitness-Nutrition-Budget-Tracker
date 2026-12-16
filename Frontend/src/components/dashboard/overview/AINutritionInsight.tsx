import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowUpRight,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  Info,
  Plus,
  CheckCircle2,
} from "lucide-react";

import type {
  NutritionInsight,
  InsightType,
} from "../../../components/types/dashboard.types";

interface AINutritionInsightProps {
  insight: NutritionInsight | null;
  isLoading?: boolean;
  onQuickLog?: (mealName: string) => void;
}

const insightConfig: Record<
  InsightType,
  {
    icon: typeof TrendingUp;
    label: string;
    badgeClass: string;
  }
> = {
  SUCCESS: {
    icon: TrendingUp,
    label: "On Track",
    badgeClass:
      "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  WARNING: {
    icon: AlertTriangle,
    label: "Needs Attention",
    badgeClass:
      "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  },
  INFO: {
    icon: Info,
    label: "Nutrition Tip",
    badgeClass:
      "border-cyan-200/80 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300",
  },
};

export default function AINutritionInsight({
  insight,
  isLoading = false,
  onQuickLog,
}: AINutritionInsightProps) {
  const [isPlanned, setIsPlanned] = useState(false);

  const handleQuickLog = () => {
    setIsPlanned(true);
    if (insight?.suggestedMeal && onQuickLog) {
      onQuickLog(insight.suggestedMeal.name);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-colors duration-200 dark:border-violet-500/20 dark:bg-[#111622]/95 dark:shadow-[0_10px_34px_rgba(0,0,0,0.35)]">
      {/* Top Gradient Accent Line */}
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-600" />

      {/* Subtle Dark-Mode Violet Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 hidden h-48 w-48 rounded-full bg-violet-600/15 blur-3xl dark:block"
      />

      {/* Header Row */}
      <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
          <Sparkles size={13} className="text-violet-600 dark:text-violet-400" />
          <span>AI Nutrition Insight</span>
        </div>

        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
          {insight?.generatedAt || "Real-time Macro Analysis"}
        </span>
      </div>

      {/* Content States */}
      {isLoading ? (
        <div className="animate-pulse space-y-3.5">
          <div className="h-6 w-28 rounded-lg bg-slate-100 dark:bg-white/[0.06]" />
          <div className="h-14 rounded-xl bg-slate-100 dark:bg-white/[0.06]" />
          <div className="h-20 rounded-xl bg-slate-100 dark:bg-white/[0.06]" />
        </div>
      ) : !insight ? (
        <div className="py-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <Lightbulb size={20} className="text-slate-400 dark:text-slate-500" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No insights available
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Log your meals to receive personalized AI nutrition guidance.
          </p>
        </div>
      ) : (
        <div className="relative space-y-4">
          {/* Status Pill + Title */}
          <div className="flex flex-wrap items-center gap-2">
            {(() => {
              const config = insightConfig[insight.type];
              const Icon = config.icon;
              return (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${config.badgeClass}`}
                >
                  <Icon size={12} />
                  {config.label}
                </span>
              );
            })()}
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {insight.title}
            </h3>
          </div>

          {/* Primary AI Message */}
          <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
            &ldquo;{insight.message}&rdquo;
          </p>

          {/* Actionable Suggested Meal Box (if provided) */}
          {insight.suggestedMeal ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/85 bg-slate-50/90 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {insight.suggestedMeal.label}
                </span>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {insight.suggestedMeal.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {insight.suggestedMeal.calories} kcal •{" "}
                  {insight.suggestedMeal.protein}g P •{" "}
                  {insight.suggestedMeal.carbs}g C •{" "}
                  {insight.suggestedMeal.fiber}g Fiber
                </p>
              </div>

              <button
                type="button"
                onClick={handleQuickLog}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                  isPlanned
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                }`}
              >
                {isPlanned ? (
                  <>
                    <CheckCircle2 size={14} />
                    <span>Planned</span>
                  </>
                ) : (
                  <>
                    <Plus size={14} />
                    <span>Quick Log</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Standard Recommendation Fallback */
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
              <div className="mb-1.5 flex items-center gap-1.5">
                <Lightbulb size={14} className="text-amber-500" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Recommended Action
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {insight.recommendation}
              </p>
            </div>
          )}

          {/* Footer: Protein Gap + Ask AI Coach CTA */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/[0.06]">
            {insight.remainingProteinGap !== undefined ? (
              <span className="text-slate-500 dark:text-slate-400">
                Remaining Protein Gap:{" "}
                <strong className="text-cyan-600 tabular-nums dark:text-cyan-400">
                  {insight.remainingProteinGap}g
                </strong>
              </span>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">
                Personalized by NutriBudget AI
              </span>
            )}

            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-1 font-semibold text-violet-700 transition-colors hover:text-violet-800 dark:text-violet-400 dark:hover:text-violet-300"
            >
              <span>Ask AI Coach</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
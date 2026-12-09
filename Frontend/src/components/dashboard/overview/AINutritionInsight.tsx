
import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  Info,
} from "lucide-react";

import type {
  NutritionInsight,
  InsightType,
} from "../../../components/types/dashboard.types";

interface AINutritionInsightProps {
  insight: NutritionInsight | null;
  isLoading?: boolean;
}

const insightConfig: Record<
  InsightType,
  {
    icon: typeof TrendingUp;
    label: string;
    color: string;
    background: string;
    border: string;
  }
> = {
  SUCCESS: {
    icon: TrendingUp,
    label: "Looking good",
    color: "text-emerald-700",
    background: "bg-emerald-50",
    border: "border-emerald-100",
  },
  WARNING: {
    icon: AlertTriangle,
    label: "Needs attention",
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-100",
  },
  INFO: {
    icon: Info,
    label: "Nutrition tip",
    color: "text-blue-700",
    background: "bg-blue-50",
    border: "border-blue-100",
  },
};

export default function AINutritionInsight({
  insight,
  isLoading = false,
}: AINutritionInsightProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-2.5 shadow-sm">
            <Sparkles size={22} className="text-emerald-600" />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              AI Nutrition Insight
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Personalized nutrition guidance
            </p>
          </div>
        </div>

        <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-emerald-700">
          AI Powered
        </span>
      </div>

      <div className="p-5">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-10 rounded-lg bg-gray-100" />
            <div className="h-5 w-3/4 rounded bg-gray-100" />
            <div className="h-16 rounded-lg bg-gray-100" />
            <div className="h-20 rounded-xl bg-gray-100" />
          </div>
        ) : !insight ? (
          <div className="py-5 text-center">
            <Lightbulb
              size={28}
              className="mx-auto text-gray-400"
            />
            <h3 className="mt-3 font-medium text-gray-800">
              No insights available
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Log your meals to receive personalized nutrition insights.
            </p>
          </div>
        ) : (
          <>
            {(() => {
              const config = insightConfig[insight.type];
              const Icon = config.icon;

              return (
                <div
                  className={`mb-4 flex items-center gap-2 rounded-lg border p-3 ${config.background} ${config.border}`}
                >
                  <Icon size={18} className={config.color} />
                  <span className={`text-sm font-medium ${config.color}`}>
                    {config.label}
                  </span>
                </div>
              );
            })()}

            <h3 className="text-base font-semibold text-gray-900">
              {insight.title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {insight.message}
            </p>

            <div className="mt-4 rounded-xl bg-gray-50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Lightbulb size={17} className="text-amber-500" />
                <span className="text-sm font-semibold text-gray-800">
                  Recommended action
                </span>
              </div>

              <p className="text-sm leading-6 text-gray-600">
                {insight.recommendation}
              </p>
            </div>

            {insight.generatedAt && (
              <p className="mt-3 text-xs text-gray-400">
                Generated: {insight.generatedAt}
              </p>
            )}
          </>
        )}

        <Link
          to="/ai-assistant"
          className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
        >
          Explore AI Assistant
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}


import {
  Beef,
  Wheat,
  Droplets,
  Sprout,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

interface MacroNutrient {
  name: string;
  consumed: number;
  target: number;
  unit: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

interface MacroNutrientCardsProps {
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;

  proteinTarget: number;
  carbohydratesTarget: number;
  fatsTarget: number;
  fiberTarget: number;
}

const MacroNutrientCards = ({
  protein,
  carbohydrates,
  fats,
  fiber,

  proteinTarget,
  carbohydratesTarget,
  fatsTarget,
  fiberTarget,
}: MacroNutrientCardsProps) => {
  const nutrients: MacroNutrient[] = [
    {
      name: "Protein",
      consumed: protein,
      target: proteinTarget,
      unit: "g",
      icon: Beef,
      color: "bg-blue-600",
      background: "bg-blue-50",
    },
    {
      name: "Carbohydrates",
      consumed: carbohydrates,
      target: carbohydratesTarget,
      unit: "g",
      icon: Wheat,
      color: "bg-amber-500",
      background: "bg-amber-50",
    },
    {
      name: "Fats",
      consumed: fats,
      target: fatsTarget,
      unit: "g",
      icon: Droplets,
      color: "bg-violet-600",
      background: "bg-violet-50",
    },
    {
      name: "Fiber",
      consumed: fiber,
      target: fiberTarget,
      unit: "g",
      icon: Sprout,
      color: "bg-emerald-600",
      background: "bg-emerald-50",
    },
  ];

  return (
    <section>
      {/* Section Header */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900">
          Macronutrient Overview
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Monitor your daily nutritional intake
        </p>
      </div>

      {/* Nutrient Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {nutrients.map((nutrient) => {
          const Icon = nutrient.icon;

          const percentage =
            nutrient.target > 0
              ? (nutrient.consumed / nutrient.target) * 100
              : 0;

          const progressWidth = Math.min(percentage, 100);

          return (
            <div
              key={nutrient.name}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-2.5 ${nutrient.background}`}
                >
                  <Icon
                    size={21}
                    className={nutrient.color.replace(
                      "bg-",
                      "text-"
                    )}
                  />
                </div>

                <span className="text-xs font-semibold text-gray-400">
                  {percentage.toFixed(0)}%
                </span>
              </div>

              {/* Nutrient Name */}
              <h4 className="mt-4 text-sm font-medium text-gray-500">
                {nutrient.name}
              </h4>

              {/* Nutrient Values */}
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-gray-900">
                  {nutrient.consumed}
                </span>

                <span className="text-sm text-gray-400">
                  / {nutrient.target} {nutrient.unit}
                </span>
              </div>

              {/* Progress Bar */}
              <div
                className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100"
                role="progressbar"
                aria-label={`${nutrient.name} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(percentage, 100)}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${nutrient.color}`}
                  style={{ width: `${progressWidth}%` }}
                />
              </div>

              {/* Remaining Amount */}
              <p className="mt-3 text-xs text-gray-500">
                {nutrient.target > nutrient.consumed
                  ? `${(nutrient.target - nutrient.consumed).toFixed(1)} ${nutrient.unit} remaining`
                  : nutrient.consumed > nutrient.target
                    ? `${(nutrient.consumed - nutrient.target).toFixed(1)} ${nutrient.unit} above target`
                    : "Daily target achieved"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default MacroNutrientCards;

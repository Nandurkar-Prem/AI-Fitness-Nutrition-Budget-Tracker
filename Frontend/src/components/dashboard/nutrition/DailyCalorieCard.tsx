
import { Flame, Target, TrendingDown, TrendingUp } from "lucide-react";

interface DailyCalorieCardProps {
  consumedCalories: number;
  dailyRequirement: number;
}

const DailyCalorieCard = ({
  consumedCalories,
  dailyRequirement,
}: DailyCalorieCardProps) => {
  const remainingCalories = dailyRequirement - consumedCalories;

  const progressPercentage =
    dailyRequirement > 0
      ? (consumedCalories / dailyRequirement) * 100
      : 0;

  const progressWidth = Math.min(progressPercentage, 100);

  const isSurplus = remainingCalories < 0;
  const isOnTarget = remainingCalories === 0;

  const getStatus = () => {
    if (isSurplus) return "Calorie Surplus";
    if (isOnTarget) return "Target Achieved";
    return "Calories Remaining";
  };

  const getStatusColor = () => {
    if (isSurplus) return "text-amber-700";
    if (isOnTarget) return "text-emerald-700";
    return "text-emerald-700";
  };

  const getStatusBackground = () => {
    if (isSurplus) return "bg-amber-50";
    return "bg-emerald-50";
  };

  const getProgressColor = () => {
    if (isSurplus) return "bg-amber-500";
    return "bg-emerald-600";
  };

  const StatusIcon = isSurplus ? TrendingUp : TrendingDown;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      {/* Card Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-2">
              <Flame className="h-5 w-5 text-orange-500" />
            </div>

            <h3 className="text-base font-semibold text-gray-900">
              Daily Calorie Intake
            </h3>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Track your daily energy consumption
          </p>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusBackground()} ${getStatusColor()}`}
        >
          <StatusIcon size={14} />
          {getStatus()}
        </div>
      </div>

      {/* Calorie Statistics */}
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Calories Consumed
          </p>

          <div className="mt-1 flex items-baseline gap-2">
            <h2 className="text-4xl font-bold tracking-tight text-gray-900">
              {consumedCalories.toLocaleString("en-IN")}
            </h2>

            <span className="text-sm font-medium text-gray-400">
              kcal
            </span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-sm text-gray-500">
            Daily Requirement
          </p>

          <p className="mt-1 text-xl font-semibold text-gray-800">
            {dailyRequirement.toLocaleString("en-IN")}{" "}
            <span className="text-sm font-medium text-gray-400">
              kcal
            </span>
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">
            Daily Progress
          </span>

          <span className="text-sm font-bold text-emerald-700">
            {progressPercentage.toFixed(1)}%
          </span>
        </div>

        <div
          className="h-3 w-full overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-label="Daily calorie progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(progressPercentage, 100)}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${getProgressColor()}`}
            style={{ width: `${progressWidth}%` }}
          />
        </div>
      </div>

      {/* Bottom Statistics */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="flex items-center gap-2 text-gray-500">
            <Target size={17} />
            <span className="text-xs font-medium">
              Daily Target
            </span>
          </div>

          <p className="mt-2 text-lg font-bold text-gray-900">
            {dailyRequirement.toLocaleString("en-IN")} kcal
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4">
          <div className="flex items-center gap-2 text-gray-500">
            <Flame size={17} />
            <span className="text-xs font-medium">
              {isSurplus ? "Above Target" : "Remaining"}
            </span>
          </div>

          <p
            className={`mt-2 text-lg font-bold ${
              isSurplus ? "text-amber-700" : "text-emerald-700"
            }`}
          >
            {Math.abs(remainingCalories).toLocaleString("en-IN")} kcal
          </p>
        </div>
      </div>
    </section>
  );
};

export default DailyCalorieCard;

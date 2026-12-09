import {
  Bell,
  CalendarDays,
  ChevronDown,
  Menu,
} from "lucide-react";

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

const DashboardHeader = ({
  onMenuClick,
}: DashboardHeaderProps) => {
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
        ? "Good afternoon"
        : "Good evening";

  const formattedDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={23} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
            {greeting}, Prem!
          </h2>

          <p className="hidden text-sm text-gray-500 sm:block">
            Here's your nutrition overview for today.
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* Date */}
        <div className="hidden items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 md:flex">
          <CalendarDays
            size={17}
            className="text-emerald-700"
          />

          <span className="text-sm font-medium text-gray-600">
            {formattedDate}
          </span>
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-gray-200 p-2.5 text-gray-600 transition-colors hover:bg-gray-50"
        >
          <Bell size={19} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-emerald-600" />
        </button>

        {/* User Profile */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-gray-50"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            PN
          </div>

          <div className="hidden text-left lg:block">
            <p className="text-sm font-semibold text-gray-900">
              Prem
            </p>
            <p className="text-xs text-gray-500">
              Personal Account
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-gray-400 lg:block"
          />
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;

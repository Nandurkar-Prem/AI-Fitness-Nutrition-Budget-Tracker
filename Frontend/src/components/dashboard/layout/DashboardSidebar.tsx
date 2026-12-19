import {
  LayoutDashboard,
  Apple,
  Search,
  Utensils,
  Dumbbell,
  Wallet,
  Sparkles,
  Target,
  Settings,
  Leaf,
  X,
  ChevronsUpDown,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Nutrition", path: "/nutrition", icon: Apple },
  { name: "Food Library", path: "/food", icon: Search },
  { name: "Meals", path: "/meals", icon: Utensils },
  { name: "Workouts", path: "/workouts", icon: Dumbbell },
  { name: "Budget", path: "/budget", icon: Wallet },
  { name: "AI Assistant", path: "/ai-assistant", icon: Sparkles, badge: "AI" },
  { name: "Goals", path: "/goals", icon: Target },
];

const getInitials = (name?: string): string => {
  if (!name?.trim()) return "NB";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const DashboardSidebar = ({
  isOpen,
  onClose,
}: DashboardSidebarProps) => {
  const { user } = useAuth();

  const displayName = user?.name?.trim() || "User";
  const initials = getInitials(user?.name);
  const subtitle = user?.email ?? "Personal";

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen w-64 flex-col
          border-r border-slate-200/80 bg-white/95 backdrop-blur-xl
          transition-all duration-300 lg:translate-x-0
          dark:border-white/[0.06] dark:bg-[#0D111A]/95
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand Header */}
        <div className="flex h-18 items-center justify-between border-b border-slate-100 px-5 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 shadow-sm shadow-emerald-600/25 ring-1 ring-emerald-400/30">
              <Leaf className="h-5 w-5 text-white" />
            </div>

            <div>
              <h1 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                NutriBudget
              </h1>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                AI Nutrition OS
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06] lg:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-5">
          <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </p>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `
                  group flex items-center gap-3 rounded-xl px-3 py-2.5
                  text-[13px] font-medium transition-all duration-200
                  ${
                    isActive
                      ? "bg-emerald-50/90 font-semibold text-emerald-900 ring-1 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/25"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-100"
                  }
                  `
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-slate-400 transition-colors group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300"
                      }
                    />

                    <span className="truncate">{item.name}</span>

                    {item.badge && (
                      <span className="ml-auto rounded-md border border-violet-200/80 bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
                        {item.badge}
                      </span>
                    )}

                    {isActive && !item.badge && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 dark:shadow-[0_0_8px_#34d399]" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Navigation & Profile */}
        <div className="border-t border-slate-100 px-3.5 py-3.5 dark:border-white/[0.06]">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `
              flex items-center gap-3 rounded-xl px-3 py-2.5
              text-[13px] font-medium transition-all duration-200
              ${
                isActive
                  ? "bg-emerald-50/90 font-semibold text-emerald-900 ring-1 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/25"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-100"
              }
              `
            }
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>

          {/* User Profile Card */}
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-50/80 p-2.5 transition-colors hover:border-slate-300/80 dark:border-white/[0.06] dark:bg-white/[0.03] dark:hover:border-white/[0.12]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-xs font-bold text-white shadow-xs">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            </div>

            <ChevronsUpDown
              size={15}
              className="shrink-0 text-slate-400 dark:text-slate-500"
            />
          </div>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
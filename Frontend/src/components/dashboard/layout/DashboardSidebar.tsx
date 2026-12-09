import {
  LayoutDashboard,
  Apple,
  Search,
  Utensils,
  Dumbbell,
  Wallet,
  Bot,
  Target,
  Settings,
  Leaf,
  X,
  UserRound,
} from "lucide-react";

import { NavLink } from "react-router-dom";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Nutrition",
    path: "/nutrition",
    icon: Apple,
  },
  {
    name: "Food Library",
    path: "/food",
    icon: Search,
  },
  {
    name: "Meals",
    path: "/meals",
    icon: Utensils,
  },
  {
    name: "Workouts",
    path: "/workouts",
    icon: Dumbbell,
  },
  {
    name: "Budget",
    path: "/budget",
    icon: Wallet,
  },
  {
    name: "AI Assistant",
    path: "/ai-assistant",
    icon: Bot,
  },
  {
    name: "Goals",
    path: "/goals",
    icon: Target,
  },
];

const DashboardSidebar = ({
  isOpen,
  onClose,
}: DashboardSidebarProps) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen w-64
          flex-col border-r border-gray-200
          bg-white transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700">
              <Leaf className="h-6 w-6 text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-gray-900">
                NutriBudget
              </h1>
              <p className="text-xs text-gray-500">
                Fitness & Nutrition
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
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
                  group flex items-center gap-3 rounded-xl
                  px-3 py-3 text-sm font-medium
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }
                  `
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={19}
                      className={
                        isActive
                          ? "text-emerald-700"
                          : "text-gray-400 group-hover:text-gray-700"
                      }
                    />

                    <span>{item.name}</span>

                    {isActive && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-emerald-600" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Navigation */}
        <div className="border-t border-gray-100 px-4 py-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `
              flex items-center gap-3 rounded-xl px-3 py-3
              text-sm font-medium transition-colors
              ${
                isActive
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-gray-600 hover:bg-gray-50"
              }
              `
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>

          {/* User Profile */}
          <div className="mt-4 flex items-center gap-3 border-t border-gray-100 pt-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
              PN
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                Prem Nandurkar
              </p>
              <p className="text-xs text-gray-500">
                Personal Account
              </p>
            </div>

            <UserRound size={18} className="text-gray-400" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;

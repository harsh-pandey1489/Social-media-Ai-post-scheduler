import {
  CalendarDaysIcon,
  LayoutDashboardIcon,
  UserIcon,
  Wand2Icon,
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {


  const navItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboardIcon,
      path: "/dashboard",
    },
    {
      name: "Accounts",
      icon: UserIcon,
      path: "/accounts",
    },
    {
      name: "Scheduler",
      icon: CalendarDaysIcon,
      path: "/schedule",
    },
    {
      name: "AI Composer",
      icon: Wand2Icon,
      path: "/ai-composer",
    },
  ];
const { logout, user } = useAuth();
console.log(user);

  const navigate = useNavigate()
  const handleLogout = () => {
  logout();
  navigate("/");
};

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 w-64
        bg-white border-r border-slate-200
        flex flex-col h-full
        transform transition-transform duration-200 ease-in-out
        md:relative md:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-800">
          Social Scheduler
        </h1>
      </div>

      {/* Menu */}
      <div className="px-4 py-5">
        <span className="text-xs uppercase tracking-wider text-slate-500">
          Menu
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-blue-50 text-blue-600 font-medium"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
  <div className="flex items-center gap-3">
    <div className="size-10 rounded-full bg-gradient-to-br from-red-400 to-pink-500 flex items-center justify-center text-white text-sm font-medium shrink-0">
      {user?.name?.charAt(0).toUpperCase() || "U"}
    </div>

    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-slate-800 truncate">
        {user?.name}
      </p>
      <p className="text-xs text-slate-500 truncate">
        {user?.email}
      </p>
    </div>
  </div>

  <button
      onClick={handleLogout}
    className="mt-4 flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-500 transition-all duration-150"
  >
    <LogOut className="w-4 h-4" />
    Sign Out
  </button>
</div>
    </aside>
  );
};

export default Sidebar;
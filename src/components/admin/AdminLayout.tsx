import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  LogOut,
  CalendarDays,
  Library,
  FileQuestion,
  Settings,
  ScrollText,
  Trophy,
} from "lucide-react";
import { AdminLogin } from "./AdminLogin";
import { isAdminAuthenticated, logout } from "./adminAuth";

const NAV_ITEMS = [
  { to: "/admin", label: "Events", icon: CalendarDays, end: true },
  { to: "/admin/banks", label: "Question Banks", icon: Library, end: false },
  {
    to: "/admin/questions",
    label: "Questions",
    icon: FileQuestion,
    end: false,
  },
  {
    to: "/admin/config",
    label: "Configuration",
    icon: Settings,
    end: false,
  },
  {
    to: "/admin/leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    end: false,
  },
  {
    to: "/admin/audit",
    label: "Audit Log",
    icon: ScrollText,
    end: false,
  },
] as const;

export function AdminLayout() {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    isAdminAuthenticated().then((authed) => {
      setAuthenticated(authed);
      setChecking(false);
    });
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <p className="text-slate-400">Checking authentication…</p>
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />;
  }

  const handleLogout = () => {
    logout();
    setAuthenticated(false);
    navigate("/admin");
  };

  return (
    <div className="min-h-screen flex bg-slate-900 text-slate-100">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-slate-700 bg-slate-800/60 flex flex-col">
        <div className="px-4 py-5 border-b border-slate-700">
          <h1 className="text-lg font-bold text-amber-400 tracking-wide">
            Quest Admin
          </h1>
        </div>

        <nav
          className="flex-1 px-2 py-4 space-y-1"
          aria-label="Admin navigation"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-amber-600/20 text-amber-300"
                    : "text-slate-300 hover:bg-slate-700 hover:text-slate-100"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-2 py-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}

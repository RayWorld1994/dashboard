import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { toggleSidebar } from "../features/uiSlice";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/projects", icon: FolderKanban, label: "Projects" },
  { to: "/tasks", icon: CheckSquare, label: "Tasks" },
  { to: "/users", icon: Users, label: "Users" },
];

export default function Sidebar() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((s) => s.ui.sidebarOpen);

  return (
    // h-screen = full viewport height
    // transition-all = smooth animation when width changes
    <aside
      className={`
        relative flex flex-col h-screen shrink-0
        bg-gray-900 dark:bg-gray-950 text-white
        border-r border-gray-800
        transition-all duration-200
        ${isOpen ? "w-56" : "w-16"}
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-800">
        <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center shrink-0">
          <LayoutDashboard size={16} />
        </div>
        {isOpen && (
          <span className="font-semibold text-sm tracking-wide text-white truncate">
            Dashboard
          </span>
        )}
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-hidden">
        {navItems.map(({ to, icon: Icon, label }) => (
          // NavLink automatically adds an "active" class when the URL matches
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
               transition-colors duration-150
               ${
                 isActive
                   ? "bg-violet-600 text-white"
                   : "text-gray-400 hover:bg-gray-800 hover:text-white"
               }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {isOpen && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse / expand button at the bottom */}
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="
          flex items-center justify-center
          h-12 border-t border-gray-800
          text-gray-400 hover:text-white hover:bg-gray-800
          transition-colors
        "
        title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
    </aside>
  );
}

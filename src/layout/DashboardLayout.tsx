import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { useAppSelector } from "../store/hooks";

export default function DashboardLayout() {
  const theme = useAppSelector((s) => s.ui.theme);

  // Sync the Redux theme to the <html> element's class list.
  // Tailwind's "dark:" prefix looks for the "dark" class on a parent element.
  // When we set it on <html> it applies everywhere.
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  return (
    // flex h-screen = sidebar and main area sit side-by-side, filling the screen
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      <Sidebar />

      {/* Right side: navbar on top, scrollable content below */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar />
        {/* flex flex-col lets child pages that opt in (e.g. BoardPage) fill the remaining height */}
        <main className="flex-1 overflow-y-auto p-6 flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

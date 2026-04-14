// src/pages/DashboardPage.tsx
//
// A simple protected page. It:
//   1. Fetches data from GET /dashboard (which requires a valid JWT)
//   2. Shows the welcome message returned by the API
//   3. Has a logout button that clears the token and sends the user to /login

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../lib/api";

interface DashboardData {
  message: string;
  userId: number;
}

export default function DashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // useEffect runs after the component mounts (renders for the first time).
  // We use it to fetch data from the API as soon as the page loads.
  useEffect(() => {
    apiFetch<DashboardData>("/dashboard")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []); // the empty [] means "run this effect only once, on mount"

  function handleLogout() {
    logout(); // clears token from localStorage + state
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            Sign out
          </button>
        </div>

        {/* API response card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          {error && (
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          )}
          {!data && !error && (
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Loading…
            </p>
          )}
          {data && (
            <>
              <p className="text-lg text-gray-900 dark:text-white font-medium">
                {data.message}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                User ID: {data.userId}
              </p>
            </>
          )}
        </div>

        <p className="mt-6 text-sm text-gray-400 dark:text-gray-500 text-center">
          You are authenticated. Build your dashboard features here.
        </p>
      </div>
    </div>
  );
}

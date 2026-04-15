import { useEffect } from "react";
import {
  FolderKanban,
  CheckSquare,
  CheckCircle2,
  Users,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchSummary,
  fetchProjects,
  fetchActivity,
} from "../features/dashboardSlice";
import StatCard from "../components/StatCard";
import ActivityFeed from "../components/ActivityFeed";

// Status badge styling for projects
const statusBadge: Record<string, string> = {
  active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

export default function DashboardPage() {
  const dispatch = useAppDispatch();

  // Read data from the Redux store
  const { summary, projects, activity, status, error } = useAppSelector(
    (s) => s.dashboard
  );

  // Fetch all three data sets when the page first mounts.
  // useEffect with [] means "run once after first render".
  useEffect(() => {
    dispatch(fetchSummary());
    dispatch(fetchProjects());
    dispatch(fetchActivity());
  }, [dispatch]);

  if (status === "loading" && !summary) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
        Failed to load dashboard: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── Summary cards ────────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Overview
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Projects"
            value={summary?.totalProjects ?? "—"}
            icon={FolderKanban}
            color="violet"
            trend="All time"
          />
          <StatCard
            label="Active Tasks"
            value={summary?.activeTasks ?? "—"}
            icon={Clock}
            color="amber"
            trend="In progress"
          />
          <StatCard
            label="Completed Tasks"
            value={summary?.completedTasks ?? "—"}
            icon={CheckCircle2}
            color="green"
            trend="Done"
          />
          <StatCard
            label="Team Members"
            value={summary?.totalUsers ?? "—"}
            icon={Users}
            color="blue"
            trend="Active users"
          />
        </div>
      </section>

      {/* ── Main content row ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Projects list — takes 2/3 of the row */}
        <section className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <FolderKanban size={16} className="text-violet-500" />
              Recent Projects
            </h2>
            <span className="text-xs text-gray-400">{projects.length} total</span>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {projects.slice(0, 6).map((project) => (
              <div key={project.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {project.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {project.owner.name} · {project._count.tasks} tasks
                  </p>
                </div>
                <span
                  className={`ml-4 shrink-0 text-xs px-2 py-1 rounded-full font-medium ${
                    statusBadge[project.status] ?? statusBadge.pending
                  }`}
                >
                  {project.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Activity feed — takes 1/3 of the row */}
        <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp size={16} className="text-violet-500" />
              Recent Activity
            </h2>
          </div>
          <div className="p-5">
            <ActivityFeed items={activity} />
          </div>
        </section>
      </div>

      {/* ── Quick stats row ──────────────────────────────────────────── */}
      <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-5">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
          <CheckSquare size={16} className="text-violet-500" />
          Quick Stats
        </h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            {
              label: "Completion rate",
              value:
                summary && summary.completedTasks + summary.activeTasks > 0
                  ? `${Math.round(
                      (summary.completedTasks /
                        (summary.completedTasks + summary.activeTasks)) *
                        100
                    )}%`
                  : "—",
            },
            {
              label: "Avg tasks / project",
              value:
                summary && summary.totalProjects > 0
                  ? (
                      (summary.activeTasks + summary.completedTasks) /
                      summary.totalProjects
                    ).toFixed(1)
                  : "—",
            },
            {
              label: "Projects per member",
              value:
                summary && summary.totalUsers > 0
                  ? (summary.totalProjects / summary.totalUsers).toFixed(1)
                  : "—",
            },
          ].map(({ label, value }) => (
            <div key={label} className="p-3 bg-gray-50 dark:bg-gray-750 rounded-xl">
              <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                {value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

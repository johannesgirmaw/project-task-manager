"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useAuth } from "@/lib/auth";
import { useTasks } from "@/lib/hooks/api/use-tasks";
import type { TaskStatus } from "@/lib/api/clients/tasks";
import type { Task } from "@/lib/api/clients/tasks";

type TaskListResponse = Task[] | { results: Task[] };

function toTaskArray(data: TaskListResponse | undefined | null): Task[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

const STATUS_CARD_COLOR: Record<
  TaskStatus,
  { text: string; bg: string; icon: React.ReactNode }
> = {
  pending: {
    text: "text-brand-purple",
    bg: "bg-brand-purple/10",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  in_progress: {
    text: "text-accent-orange",
    bg: "bg-accent-orange/10",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  completed: {
    text: "text-brand-green",
    bg: "bg-brand-green/10",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

const PIE_COLORS = ["#722EDC", "#FFA500", "#00C29F"];
const BAR_CHART_FILL = "#17A2B8";

const TOOLTIP_STYLE = {
  borderRadius: "10px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  padding: "12px 16px",
  fontSize: "13px",
  fontWeight: 500,
} as const;

function countByStatus(tasks: Task[]) {
  const out: Record<TaskStatus, number> = {
    pending: 0,
    in_progress: 0,
    completed: 0,
  };
  for (const t of tasks) {
    out[t.status] += 1;
  }
  return out;
}

function tasksByMonth(tasks: Task[]) {
  const map = new Map<string, number>();
  for (const t of tasks) {
    if (!t.created_at) continue;
    const d = new Date(t.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      const [y, m] = key.split("-").map(Number);
      return { month: months[m - 1], short: key, count };
    });
}

export default function DashboardPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const { data: tasks, isLoading, error, isFetched } = useTasks();

  useEffect(() => {
    if (!isFetched) return;
    if (
      error &&
      (error as { response?: { status?: number } })?.response?.status === 401
    ) {
      logout().then(() => router.replace("/login"));
    }
  }, [isFetched, error, logout, router]);

  const counts = useMemo(() => {
    const list = toTaskArray(tasks as TaskListResponse | undefined);
    return countByStatus(list);
  }, [tasks]);

  const byMonth = useMemo(
    () => tasksByMonth(toTaskArray(tasks as TaskListResponse | undefined)),
    [tasks],
  );

  const pieData = useMemo(
    () =>
      (["pending", "in_progress", "completed"] as TaskStatus[]).map((s) => ({
        name: STATUS_LABEL[s],
        value: counts[s],
      })),
    [counts],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center py-24">
        <div
          className="h-10 w-10 animate-spin rounded-full border-2 border-brand-green border-t-transparent"
          aria-hidden
        />
        <p className="mt-5 text-sm font-medium text-text-secondary">
          Loading dashboard…
        </p>
        <p className="mt-1 text-xs text-text-muted">Fetching your task data</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-red-200/80 bg-content-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <p className="mt-4 font-medium text-text-primary">
          Could not load dashboard
        </p>
        <p className="mt-1 text-sm text-text-secondary">
          Try signing in again or check your connection.
        </p>
      </div>
    );
  }

  const list = toTaskArray(tasks as TaskListResponse | undefined);
  const total = list.length;

  return (
    <div className="mx-auto max-w-[1600px]">
      {/* Page header — clear hierarchy, generous spacing */}
      <header className="mb-10">
        <nav
          className="flex items-center gap-2 text-[13px] text-text-muted"
          aria-label="Breadcrumb"
        >
          <span>Spaces</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-3.5 w-3.5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
          <span className="flex items-center gap-2 font-medium text-text-primary">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-purple/10 text-brand-purple"
              aria-hidden
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </span>
            Task Manager
          </span>
        </nav>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Task counts and distribution across your workspace
        </p>
      </header>

      {/* Summary cards — consistent padding, tabular numbers, subtle elevation */}
      <section className="mb-10" aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="sr-only">
          Task summary
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {(["pending", "in_progress", "completed"] as TaskStatus[]).map(
            (status) => (
              <article
                key={status}
                className="rounded-xl border border-border-light bg-content-card p-6 shadow-sm transition-shadow duration-200 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`text-[13px] font-medium uppercase tracking-wider ${STATUS_CARD_COLOR[status].text}`}
                  >
                    {STATUS_LABEL[status]}
                  </span>
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${STATUS_CARD_COLOR[status].bg} ${STATUS_CARD_COLOR[status].text}`}
                    aria-hidden
                  >
                    {STATUS_CARD_COLOR[status].icon}
                  </span>
                </div>
                <p className="mt-4 font-semibold tabular-nums tracking-tight text-2xl text-text-primary sm:text-3xl">
                  {counts[status]}
                </p>
              </article>
            ),
          )}
          <article className="rounded-xl border border-border-light bg-content-card p-6 shadow-sm transition-shadow duration-200 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <div className="flex items-start justify-between gap-3">
              <span className="text-[13px] font-medium uppercase tracking-wider text-accent-blue">
                Total tasks
              </span>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-blue/10 text-accent-blue"
                aria-hidden
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </span>
            </div>
            <p className="mt-4 font-semibold tabular-nums tracking-tight text-2xl text-text-primary sm:text-3xl">
              {total}
            </p>
          </article>
        </div>
      </section>

      {total === 0 ? (
        <section className="rounded-xl border border-border-light bg-content-card p-12 text-center shadow-sm sm:p-16">
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-page-bg text-text-muted"
            aria-hidden
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h2 className="mt-5 text-lg font-semibold text-text-primary">
            No data yet
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-text-secondary">
            Create tasks to see counts and charts here.
          </p>
          <Link
            href="/tasks"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-green px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-green focus:ring-offset-2"
          >
            Go to tasks
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>
        </section>
      ) : (
        <section
          className="grid gap-6 lg:grid-cols-2"
          aria-labelledby="charts-heading"
        >
          <h2 id="charts-heading" className="sr-only">
            Charts
          </h2>

          {/* Bar chart card */}
          <article className="rounded-xl border border-border-light bg-content-card shadow-sm overflow-hidden">
            <div className="border-b border-border-light px-6 py-5">
              <h3 className="text-base font-semibold text-text-primary">
                Tasks created over time
              </h3>
              <p className="mt-0.5 text-[13px] text-text-secondary">
                New tasks per month
              </p>
            </div>
            <div className="p-6 pt-4">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={byMonth}
                    margin={{ top: 12, right: 12, left: -8, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E5E7EB"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{
                        fontSize: 12,
                        fill: "#6B7280",
                        fontFamily: "inherit",
                      }}
                      axisLine={{ stroke: "#E5E7EB" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{
                        fontSize: 12,
                        fill: "#6B7280",
                        fontFamily: "inherit",
                      }}
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      width={28}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      cursor={{ fill: "rgba(0,0,0,0.04)" }}
                    />
                    <Bar
                      dataKey="count"
                      fill={BAR_CHART_FILL}
                      radius={[6, 6, 0, 0]}
                      name="Tasks"
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </article>

          {/* Pie chart card */}
          <article className="rounded-xl border border-border-light bg-content-card shadow-sm overflow-hidden">
            <div className="border-b border-border-light px-6 py-5">
              <h3 className="text-base font-semibold text-text-primary">
                Tasks by status
              </h3>
              <p className="mt-0.5 text-[13px] text-text-secondary">
                Distribution across workflow
              </p>
            </div>
            <div className="p-6 pt-4">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={96}
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) =>
                        percent > 0
                          ? `${name} ${(percent * 100).toFixed(0)}%`
                          : ""
                      }
                      labelLine={false}
                    >
                      {pieData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                          stroke="none"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => [v, "Tasks"]}
                      contentStyle={TOOLTIP_STYLE}
                    />
                    <Legend
                      layout="horizontal"
                      align="center"
                      verticalAlign="bottom"
                      wrapperStyle={{ paddingTop: "16px" }}
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => (
                        <span className="text-[13px] text-text-secondary">
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </article>
        </section>
      )}
    </div>
  );
}

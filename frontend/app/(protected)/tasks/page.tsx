"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useTasks, useDeleteTask, useUpdateTask } from "@/lib/hooks/api/use-tasks";
import { queryKeys } from "@/lib/core/query-keys";
import type { Task, TaskStatus } from "@/lib/api/clients/tasks";
import { TaskModal } from "./components/TaskModal";
import { DatePicker } from "./components/DatePicker";
import { ConfirmDeleteModal } from "./components/ConfirmDeleteModal";

const STATUS_STYLE: Record<TaskStatus, string> = {
  pending: "bg-page-bg text-text-secondary border-border-light",
  in_progress: "bg-amber-50 text-amber-800 border-amber-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

const BOARD_COLUMNS: TaskStatus[] = ["pending", "in_progress", "completed"];

const COLUMN_HEADER_LABEL: Record<TaskStatus, string> = {
  pending: "TO DO",
  in_progress: "IN PROGRESS",
  completed: "DONE",
};

function formatDate(s: string | null) {
  if (!s) return "—";
  try {
    return new Date(s).toLocaleDateString();
  } catch {
    return s;
  }
}

export default function TasksPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<"list" | "grid" | "board">("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const listParams = useMemo(
    () => ({
      page,
      search,
      status: statusFilter,
      dueDateFrom: fromDate || undefined,
      dueDateTo: toDate || undefined,
    }),
    [page, search, statusFilter, fromDate, toDate]
  );

  const { data, isLoading, error, isFetched, refetch } = useTasks(listParams);
  const deleteTask = useDeleteTask();
  const updateTask = useUpdateTask();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [createDefaultStatus, setCreateDefaultStatus] = useState<TaskStatus | undefined>(undefined);
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);

  useEffect(() => {
    if (!isFetched) return;
    if (error && (error as { response?: { status?: number } })?.response?.status === 401) {
      logout().then(() => router.replace("/login"));
    }
  }, [isFetched, error, logout, router]);

  function handleCloseModal() {
    setModalOpen(false);
    setEditingTask(null);
    setCreateDefaultStatus(undefined);
    queryClient.invalidateQueries({ queryKey: queryKeys.api.tasks.all });
    refetch();
  }

  function handleAddTask(status?: TaskStatus) {
    setEditingTask(null);
    setCreateDefaultStatus(status);
    setModalOpen(true);
  }

  function handleEditTask(task: Task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  function handleDelete(task: Task) {
    setTaskPendingDelete(task);
  }

  function handleConfirmDelete() {
    if (!taskPendingDelete) return;
    deleteTask.mutate(taskPendingDelete.id, {
      onSettled: () => {
        setTaskPendingDelete(null);
      },
    });
  }

  const handleBoardDragStart = useCallback((e: React.DragEvent, task: Task) => {
    e.dataTransfer.setData("application/json", JSON.stringify({ id: task.id, status: task.status }));
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleBoardDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleBoardDrop = useCallback(
    (e: React.DragEvent, newStatus: TaskStatus) => {
      e.preventDefault();
      try {
        const raw = e.dataTransfer.getData("application/json");
        const { id, status: prevStatus } = JSON.parse(raw) as { id: string; status: TaskStatus };
        if (prevStatus === newStatus) return;
        updateTask.mutate(
          { id, data: { status: newStatus } },
          {
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: queryKeys.api.tasks.all });
              refetch();
            },
          }
        );
      } catch {
        // ignore invalid drop data
      }
    },
    [updateTask, queryClient, refetch]
  );

  const tasks = data?.results ?? [];
  const totalCount = data?.count ?? tasks.length;
  const pageSize = data?.page_size ?? 10;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize || 1));

  useEffect(() => {
    // When filters change, reset to first page so we don't request out-of-range pages.
    setPage(1);
  }, [search, statusFilter, fromDate, toDate]);

  if (isLoading && !data) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center py-20">
        <span className="loading loading-spinner loading-lg text-brand-green" />
        <p className="mt-4 text-sm text-text-secondary">Loading tasks…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-content-card p-6 text-red-600 shadow-sm">
        Failed to load tasks. Try signing in again.
      </div>
    );
  }

  const list = tasks;
  const visibleCount = tasks.length;

  return (
    <div className="mx-auto max-w-[1600px]">
      {/* Context header — Jira-style: project + view tabs */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-text-muted">
          <span>Spaces</span>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          <span className="flex items-center gap-1.5 font-medium text-text-primary">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-purple/10 text-brand-purple">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </span>
            Task Manager
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1 border-b border-border-light">
          <Link
            href="/tasks/dashboard"
            className="flex items-center gap-2 rounded-t-md border-b-2 border-transparent px-4 py-3 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
            </svg>
            Summary
          </Link>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-2 rounded-t-md border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              viewMode === "list"
                ? "border-brand-purple text-brand-purple"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
            </svg>
            Backlog
          </button>
          <button
            type="button"
            onClick={() => setViewMode("board")}
            className={`flex items-center gap-2 rounded-t-md border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              viewMode === "board"
                ? "border-brand-purple text-brand-purple"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
            Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-2 rounded-t-md border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              viewMode === "grid"
                ? "border-brand-purple text-brand-purple"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
            Grid
          </button>
        </div>
      </div>

      {/* Toolbar — search placeholder, view toggles, Create */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="flex w-full max-w-md items-center rounded-md border border-border-light bg-content-card px-3 py-2 text-sm text-text-primary shadow-sm focus-within:ring-2 focus-within:ring-brand-purple/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mr-2 h-4 w-4 shrink-0 text-text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or description…"
              className="h-5 w-full border-none bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            />
          </div>
          <p className="text-sm text-text-secondary">
            {visibleCount} {visibleCount === 1 ? "task" : "tasks"} on page {page} of {totalPages}
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleAddTask()}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-green px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add task
        </button>
      </div>

      {/* Content area — no outer card; full-bleed for Jira feel */}
      <div>
        {list.length === 0 && viewMode !== "board" ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-medium bg-content-card py-20 text-center shadow-sm">
            <div className="mb-4 rounded-full border border-border-light bg-page-bg p-5">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="font-medium text-text-primary">No tasks yet</p>
            <p className="mt-1 text-sm text-text-secondary">Create your first task to get started.</p>
            <button
              type="button"
              onClick={() => handleAddTask()}
              className="mt-6 rounded-lg bg-brand-green px-5 py-2.5 font-medium text-white transition-opacity hover:opacity-95"
            >
              Add task
            </button>
          </div>
        ) : viewMode === "board" ? (
          <div className="flex min-h-[480px] gap-5 overflow-x-auto pb-4">
            {BOARD_COLUMNS.map((status) => {
              const columnTasks = list.filter((t) => t.status === status);
              return (
                <div
                  key={status}
                  className="flex min-w-[280px] max-w-[280px] flex-shrink-0 flex-col rounded-lg border border-border-light bg-page-bg/60"
                  onDragOver={handleBoardDragOver}
                  onDrop={(e) => handleBoardDrop(e, status)}
                >
                  <div className="flex items-center justify-between border-b border-border-light px-4 py-3">
                    <div>
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
                        {COLUMN_HEADER_LABEL[status]}
                      </h2>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {columnTasks.length} of {list.length}
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto p-3 min-h-[220px]">
                    {columnTasks.map((t) => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={(e) => handleBoardDragStart(e, t)}
                        className="cursor-grab rounded-lg border border-border-light bg-content-card p-4 shadow-sm transition-shadow active:cursor-grabbing hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="min-w-0 flex-1 text-sm font-medium leading-snug text-text-primary line-clamp-2">{t.title}</h3>
                          <button
                            type="button"
                            onClick={() => handleEditTask(t)}
                            className="shrink-0 rounded p-1 text-text-muted transition-colors hover:bg-page-bg hover:text-text-primary"
                            title="Edit"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                        </div>
                        {t.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs text-text-secondary">{t.description}</p>
                        )}
                        <div className="mt-3 flex items-center gap-2 border-t border-border-light pt-2">
                          <span className="text-xs text-text-muted">Due {formatDate(t.due_date)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border-light p-3">
                    <button
                      type="button"
                      onClick={() => handleAddTask(status)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border-medium py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-purple hover:bg-brand-purple/5 hover:text-brand-purple"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Create
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : viewMode === "list" ? (
          <div className="rounded-2xl border border-border-light bg-content-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-light px-5 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
                    Status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value === "all"
                          ? "all"
                          : (e.target.value as TaskStatus)
                      )
                    }
                    className="h-8 rounded-md border border-border-light bg-white px-2.5 text-xs font-medium text-text-primary shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/30"
                  >
                    <option value="all">All</option>
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
                    Due date
                  </span>
                  <DatePicker
                    label=""
                    value={fromDate}
                    onChange={setFromDate}
                    placeholder="From"
                    className="!mt-0"
                  />
                  <span className="text-xs text-text-muted">to</span>
                  <DatePicker
                    label=""
                    value={toDate}
                    onChange={setToDate}
                    placeholder="To"
                    className="!mt-0"
                  />
                </div>
              </div>
              {(statusFilter !== "all" || fromDate || toDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setFromDate("");
                    setToDate("");
                  }}
                  className="text-xs font-medium text-text-muted hover:text-text-primary"
                >
                  Clear filters
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-left text-sm text-text-primary">
                <thead>
                  <tr className="bg-page-bg/80 text-xs font-semibold uppercase tracking-wide text-text-muted">
                    <th className="py-3.5 pl-5 pr-3 text-[11px] font-semibold text-text-muted first:rounded-tl-2xl">
                      Title
                    </th>
                    <th className="hidden py-3.5 px-3 text-[11px] font-semibold text-text-muted sm:table-cell">
                      Status
                    </th>
                    <th className="hidden py-3.5 px-3 text-[11px] font-semibold text-text-muted md:table-cell">
                      Due date
                    </th>
                    <th className="w-28 py-3.5 pr-5 pl-3 text-right text-[11px] font-semibold text-text-muted last:rounded-tr-2xl">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {list.map((t, idx) => (
                    <tr
                      key={t.id}
                      className={[
                        "group transition-colors",
                        idx % 2 === 0 ? "bg-content-card" : "bg-page-bg/40",
                        "hover:bg-page-bg/80",
                      ].join(" ")}
                    >
                      <td className="py-4 pl-5 pr-3">
                        <div className="font-medium text-text-primary">{t.title}</div>
                        {t.description && (
                          <div className="mt-0.5 line-clamp-1 text-xs text-text-secondary">
                            {t.description}
                          </div>
                        )}
                      </td>
                      <td className="hidden py-4 px-3 sm:table-cell">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[t.status]}`}
                        >
                          {STATUS_LABEL[t.status]}
                        </span>
                      </td>
                      <td className="hidden py-4 px-3 text-xs text-text-secondary md:table-cell">
                        {formatDate(t.due_date)}
                      </td>
                      <td className="py-4 pr-5 pl-3 text-right">
                        <div className="inline-flex justify-end gap-1 rounded-full bg-content-card/60 px-1.5 py-0.5 group-hover:bg-content-card">
                          <button
                            type="button"
                            onClick={() => handleEditTask(t)}
                            className="rounded-full p-1.5 text-text-secondary transition-colors hover:bg-page-bg hover:text-text-primary"
                            title="Edit"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                              />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(t)}
                            disabled={deleteTask.isPending}
                            className="rounded-full p-1.5 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                            title="Delete"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <section aria-label="Tasks in grid view" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((t) => (
              <article
                key={t.id}
                className="flex flex-col rounded-xl border border-border-light bg-content-card shadow-sm transition-shadow duration-200 hover:shadow-[0_2px_12px_rgba(0,0,0,0.08)]"
              >
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-text-primary line-clamp-2">
                      {t.title}
                    </h3>
                    <div className="flex shrink-0 gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleEditTask(t)}
                        className="rounded-lg p-2 text-text-muted transition-colors hover:bg-page-bg hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-purple/30 focus:ring-offset-1"
                        title="Edit"
                        aria-label={`Edit ${t.title}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t)}
                        disabled={deleteTask.isPending}
                        className="rounded-lg p-2 text-text-muted transition-colors hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:ring-offset-1 disabled:opacity-50"
                        title="Delete"
                        aria-label={`Delete ${t.title}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  {t.description && (
                    <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-text-secondary">
                      {t.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider ${STATUS_STYLE[t.status]}`}
                      aria-label={`Status: ${STATUS_LABEL[t.status]}`}
                    >
                      {STATUS_LABEL[t.status]}
                    </span>
                    <span className="text-[13px] tabular-nums text-text-muted">
                      Due {formatDate(t.due_date)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 border-t border-border-light p-4">
                  <button
                    type="button"
                    onClick={() => handleEditTask(t)}
                    className="flex-1 rounded-lg border border-border-medium bg-content-card py-2.5 text-[13px] font-medium text-text-primary transition-colors hover:bg-page-bg focus:outline-none focus:ring-2 focus:ring-brand-purple/30 focus:ring-offset-2"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t)}
                    disabled={deleteTask.isPending}
                    className="rounded-lg border border-red-200 bg-content-card px-4 py-2.5 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:ring-offset-2 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-text-secondary">
          <div className="flex items-center gap-2">
            <span>
              Page <span className="font-medium text-text-primary">{page}</span> of{" "}
              <span className="font-medium text-text-primary">{totalPages}</span>
            </span>
            <span className="hidden sm:inline-block text-text-muted">
              Showing {visibleCount} of {totalCount} tasks
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-border-light bg-content-card px-3 py-1.5 text-sm font-medium text-text-primary shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-page-bg"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-border-light bg-content-card px-3 py-1.5 text-sm font-medium text-text-primary shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-page-bg"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={handleCloseModal}
        task={editingTask}
        defaultStatus={createDefaultStatus}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: queryKeys.api.tasks.all })}
      />
      <ConfirmDeleteModal
        open={!!taskPendingDelete}
        task={taskPendingDelete}
        onCancel={() => setTaskPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteTask.isPending}
      />
    </div>
  );
}

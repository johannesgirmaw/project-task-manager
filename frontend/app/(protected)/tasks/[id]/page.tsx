"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import {
  useTask,
  useUpdateTask,
  useDeleteTask,
} from "@/lib/hooks/api/use-tasks";
import type { TaskStatus } from "@/lib/api/clients/tasks";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { logout } = useAuth();
  const id = params.id as string;
  const { data: task, isLoading, error, isFetched } = useTask(id);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
      setStatus(task.status);
      setDueDate(task.due_date ?? "");
    }
  }, [task]);

  useEffect(() => {
    if (!isFetched) return;
    if (error && (error as { response?: { status?: number } })?.response?.status === 401) {
      logout().then(() => router.replace("/login"));
    }
  }, [isFetched, error, logout, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateTask.mutateAsync({
        id,
        data: {
          title,
          description: description || undefined,
          status,
          due_date: dueDate || null,
        },
      });
      router.refresh();
    } catch {
      // Error via mutation state
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this task?")) return;
    try {
      await deleteTask.mutateAsync(id);
      router.replace("/tasks");
      router.refresh();
    } catch {
      // Error via mutation state
    }
  }

  if (isLoading || !task) {
    return (
      <div className="flex justify-center py-12">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>Failed to load task.</span>
        <Link href="/tasks" className="link font-medium">
          Back to tasks
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 text-3xl font-bold">Edit task</h1>
      <div className="card bg-base-100 shadow-sm border border-base-300">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            {updateTask.isError && (
              <div className="alert alert-error text-sm">
                <span>Failed to update task. Try again.</span>
              </div>
            )}
            <div className="form-control w-full">
              <label htmlFor="title" className="label">
                <span className="label-text">Title</span>
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Task title"
                className="input input-bordered w-full"
              />
            </div>
            <div className="form-control w-full">
              <label htmlFor="description" className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="textarea textarea-bordered w-full"
              />
            </div>
            <div className="form-control w-full">
              <label htmlFor="status" className="label">
                <span className="label-text">Status</span>
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="select select-bordered w-full"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-control w-full">
              <label htmlFor="due_date" className="label">
                <span className="label-text">Due date</span>
              </label>
              <input
                id="due_date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input input-bordered w-full"
              />
            </div>
            <div className="card-actions flex-wrap justify-end gap-2 pt-4">
              <Link href="/tasks" className="btn btn-ghost">
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteTask.isPending}
                className="btn btn-error btn-outline"
              >
                {deleteTask.isPending ? "…" : "Delete"}
              </button>
              <button
                type="submit"
                disabled={updateTask.isPending}
                className="btn btn-primary"
              >
                {updateTask.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

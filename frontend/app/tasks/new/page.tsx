"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCreateTask } from "@/lib/hooks/api/use-tasks";
import type { TaskStatus } from "@/lib/api/clients/tasks";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function NewTaskPage() {
  const router = useRouter();
  const createTask = useCreateTask();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [dueDate, setDueDate] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const task = await createTask.mutateAsync({
        title,
        description: description || undefined,
        status,
        due_date: dueDate || null,
      });
      router.push(`/tasks/${task.id}`);
      router.refresh();
    } catch {
      // Error surfaced via mutation state if needed
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 text-3xl font-bold">New task</h1>
      <div className="card bg-base-100 shadow-sm border border-base-300">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            {createTask.isError && (
              <div className="alert alert-error text-sm">
                <span>Failed to create task. Try again.</span>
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
            <div className="card-actions justify-end gap-2 pt-4">
              <Link href="/tasks" className="btn btn-ghost">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={createTask.isPending}
                className="btn btn-primary"
              >
                {createTask.isPending ? "Creating…" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

 "use client";

import { useState, useEffect, useCallback } from "react";
import type { Task, TaskStatus } from "@/lib/api/clients/tasks";
import { useCreateTask, useUpdateTask } from "@/lib/hooks/api/use-tasks";
import { DatePicker } from "./DatePicker";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  /** When creating (task is null), prefill status e.g. when opening from a board column. */
  defaultStatus?: TaskStatus;
  onSuccess?: () => void;
}

export function TaskModal({ open, onClose, task, defaultStatus, onSuccess }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [dueDate, setDueDate] = useState("");
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const isEdit = !!task;
  const isPending = createTask.isPending || updateTask.isPending;
  const isError = createTask.isError || updateTask.isError;

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
      setStatus(task.status);
      setDueDate(task.due_date ?? "");
    } else {
      setTitle("");
      setDescription("");
      setStatus(defaultStatus ?? "pending");
      setDueDate("");
    }
  }, [task, defaultStatus, open]);

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, handleEscape]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (isEdit && task) {
        await updateTask.mutateAsync({
          id: task.id,
          data: { title, description: description || undefined, status, due_date: dueDate || null },
        });
      } else {
        await createTask.mutateAsync({
          title,
          description: description || undefined,
          status,
          due_date: dueDate || null,
        });
      }
      onSuccess?.();
      onClose();
    } catch {
      // Error shown via isError
    }
  }

  const inputClass =
    "w-full rounded-lg border border-border-light bg-white px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green";

  return (
    <div className={`modal ${open ? "modal-open" : ""}`} role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div className="modal-box max-w-md w-full rounded-2xl border border-border-light bg-content-card shadow-card-lg">
        <h3 id="task-modal-title" className="text-lg font-semibold text-text-primary pb-4 border-b border-border-light">
          {isEdit ? "Edit task" : "Add task"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {isError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
              {isEdit ? "Failed to update task." : "Failed to create task."}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Task title"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className={`${inputClass} resize-none`}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className={inputClass}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <DatePicker
              label="Due date"
              value={dueDate}
              onChange={setDueDate}
              placeholder="No due date"
              className="w-full"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-border-light">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border-medium bg-white px-4 py-2 text-sm font-medium text-text-primary hover:bg-page-bg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-brand-green text-white font-medium px-4 py-2 flex items-center gap-2 hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              <span className="inline-block">→</span>
              {isPending ? "Saving…" : isEdit ? "Save" : "Add task"}
            </button>
          </div>
        </form>
      </div>
      <div
        className="modal-backdrop bg-[#343A40]/50 backdrop-blur-[2px]"
        onClick={onClose}
        role="button"
        tabIndex={-1}
        aria-label="Close modal"
      />
    </div>
  );
}

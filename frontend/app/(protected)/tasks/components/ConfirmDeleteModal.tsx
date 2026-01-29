 "use client";

import { useEffect, useCallback } from "react";
import type { Task } from "@/lib/api/clients/tasks";

interface ConfirmDeleteModalProps {
  open: boolean;
  task: Task | null;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function ConfirmDeleteModal({
  open,
  task,
  onCancel,
  onConfirm,
  loading,
}: ConfirmDeleteModalProps) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") onCancel();
    },
    [open, onCancel]
  );

  useEffect(() => {
    if (!open) return;
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, handleKey]);

  const title = task?.title ?? "this task";

  return (
    <div className={`modal modal-open ${open ? "" : "pointer-events-none opacity-0"}`} role="dialog" aria-modal="true">
      <div className="modal-box max-w-sm rounded-2xl border border-border-light bg-content-card shadow-card-lg">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v4m0 4h.01M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">Delete task</h3>
            <p className="mt-1 text-sm text-text-secondary">
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-text-primary">"{title}"</span>? This action cannot be
              undone.
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-border-medium bg-white px-4 py-2 text-sm font-medium text-text-primary hover:bg-page-bg transition-colors disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {loading && (
              <span className="loading loading-spinner loading-xs text-white" aria-hidden="true" />
            )}
            <span>Delete</span>
          </button>
        </div>
      </div>
      <div
        className="modal-backdrop bg-[#343A40]/50 backdrop-blur-[2px]"
        onClick={onCancel}
        role="button"
        aria-label="Close delete confirmation"
      />
    </div>
  );
}


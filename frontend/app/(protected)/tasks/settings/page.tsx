"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useChangePassword } from "@/lib/hooks/api/use-auth";

export default function SettingsPage() {
  const router = useRouter();
  const changePassword = useChangePassword();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isPending = changePassword.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMessage("");

    if (newPassword !== confirmPassword) {
      changePassword.reset();
      return;
    }

    try {
      await changePassword.mutateAsync({
        old_password: currentPassword,
        new_password: newPassword,
      });
      setSuccessMessage("Your password has been updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } catch {
      // Error surfaced via changePassword.isError
    }
  }

  const inputClass =
    "w-full rounded-lg border border-border-light bg-white px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-purple/30 focus:border-brand-purple";

  return (
    <div className="mx-auto max-w-xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your account security.
        </p>
      </header>

      <section className="rounded-xl border border-border-light bg-content-card p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text-primary">
          Change password
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Update your password to keep your workspace secure.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {changePassword.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Failed to change password. Check your current password and try
              again.
            </div>
          )}
          {successMessage && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {successMessage}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-primary">
              Current password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoComplete="current-password"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-primary">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-primary">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={inputClass}
            />
            {newPassword &&
              confirmPassword &&
              newPassword !== confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  Passwords do not match.
                </p>
              )}
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t border-border-light pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-lg border border-border-medium bg-white px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-page-bg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-green px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {isPending ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}


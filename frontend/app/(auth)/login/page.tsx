"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import * as authClient from "@/lib/api/clients/auth";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await authClient.login(username, password);
      if (typeof window !== "undefined") localStorage.setItem("token", token);
      router.replace("/tasks");
      router.refresh();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? ((err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail ?? "Login failed")
          : "Login failed";
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex">
      {/* Left: white content */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 bg-content-card">
        <div className="w-full max-w-md mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-purple mb-1">
            Welcome back.
          </h1>
          <p className="text-text-secondary text-sm mb-8">
            Log in with your data.
          </p>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-text-primary mb-1.5"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Username"
                className="w-full rounded-lg border border-border-light bg-white px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                autoComplete="username"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-text-primary mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Password"
                className="w-full rounded-lg border border-border-light bg-white px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-green text-white font-medium py-2.5 px-4 flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              <span className="inline-block">→</span>
              {loading ? "Signing in…" : "Log in"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-text-secondary">
            No account?{" "}
            <Link
              href="/register"
              className="font-medium text-brand-purple hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
      {/* Right: dark panel with curved corner */}
      <div className="hidden lg:flex lg:w-[38%] bg-panel-dark relative items-center justify-center px-8 rounded-l-[3rem]">
        <p className="text-white text-xl sm:text-2xl font-bold text-center max-w-xs leading-snug">
          This is a task manager for{" "}
          <span className="text-brand-teal">as sales and marketing team.</span>
        </p>
      </div>
    </main>
  );
}

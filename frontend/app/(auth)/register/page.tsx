"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import * as authApi from "@/lib/api/clients/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authApi.register({
        username,
        email: email || undefined,
        password,
      });
      setSession(token, user);
      router.replace("/tasks");
      router.refresh();
    } catch (err: unknown) {
      const res = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: Record<string, string[]> } }).response?.data
        : null;
      const msg = res
        ? Object.entries(res)
            .map(([k, v]) => (Array.isArray(v) ? `${k}: ${v.join(" ")}` : `${k}: ${v}`))
            .join("; ") || "Registration failed"
        : "Registration failed";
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
            Welcome to Task Manager.
          </h1>
          <p className="text-text-secondary text-sm mb-8">Create your account and explore.</p>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-text-primary mb-1.5">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Username"
                className="w-full rounded-lg border border-border-light bg-[#F0F0F0] px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                autoComplete="username"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-lg border border-border-light bg-[#F0F0F0] px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-primary mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                placeholder="Password"
                className="w-full rounded-lg border border-border-light bg-[#F0F0F0] px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                autoComplete="new-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-green text-white font-medium py-2.5 px-4 flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              <span className="inline-block">→</span>
              {loading ? "Creating account…" : "Sign up"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-text-secondary">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-brand-purple hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
      {/* Right: dark panel with curved corner */}
      <div className="hidden lg:flex lg:w-[38%] bg-panel-dark relative items-center justify-center px-8 rounded-l-[3rem]">
        <p className="text-white text-xl sm:text-2xl font-bold text-center max-w-xs leading-snug">
          Join our platform today{" "}
          <span className="text-brand-teal">and start your journey with us.</span>
        </p>
      </div>
    </main>
  );
}

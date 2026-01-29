"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as authClient from "@/lib/api/clients/auth";

/**
 * Wraps protected content. Validates the token with the backend; if missing
 * or invalid, shows only loading then redirects to /login. Does not render
 * children until the user is authenticated.
 */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "authenticated">("loading");

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) {
        router.replace("/login");
        return;
      }
      try {
        await authClient.me();
        if (!cancelled) setStatus("authenticated");
      } catch {
        if (typeof window !== "undefined") localStorage.removeItem("token");
        if (!cancelled) router.replace("/login");
      }
    }

    checkAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Never render sidebar/header or any protected content until authenticated.
  // Show only a full-viewport loading screen so nothing else is visible.
  if (status !== "authenticated") {
    return (
      <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-page-bg">
        <span
          className="loading loading-spinner loading-lg text-brand-green"
          aria-hidden
        />
        <span className="sr-only">Checking authentication…</span>
      </div>
    );
  }

  return <>{status === "authenticated" ? children : null}</>;
}

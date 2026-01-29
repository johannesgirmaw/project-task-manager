"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/useAuth";

/**
 * Renders children only when the user is authenticated.
 * Until then: shows full-screen loading; redirects to /login when unauthenticated.
 * Use as a layout for protected segments so the inner layout (e.g. sidebar/header)
 * never mounts until auth is verified.
 */
export interface ProtectedRouteProps {
  children: ReactNode;
  /** Where to redirect when unauthenticated. Default: "/login" */
  redirectTo?: string;
  /** Optional custom loading UI. */
  loadingFallback?: ReactNode;
}

const defaultLoadingFallback = (
  <div
    className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-page-bg"
    data-auth-loading
  >
    <span
      className="loading loading-spinner loading-lg text-brand-green"
      aria-hidden
    />
    <span className="sr-only">Checking authentication…</span>
  </div>
);

export function ProtectedRoute({
  children,
  redirectTo = "/login",
  loadingFallback = defaultLoadingFallback,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { status, user } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(redirectTo);
    }
  }, [status, redirectTo, router]);

  if (status === "idle" || status === "loading") {
    return <>{loadingFallback}</>;
  }

  if (status === "unauthenticated") {
    return <>{loadingFallback}</>;
  }

  if (status === "authenticated" && user) {
    return <>{children}</>;
  }

  return <>{loadingFallback}</>;
}

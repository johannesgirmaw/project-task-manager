"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as authClient from "@/lib/api/clients/auth";

/**
 * Protects all routes under (protected). Does NOT render children until
 * the user is authenticated (token present and validated via /me).
 * This runs as the segment layout so the inner layout (e.g. tasks drawer)
 * never mounts until auth is verified — avoiding any flash of sidebar/header.
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "authenticated">("loading");

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) {
        if (!cancelled) router.replace("/login");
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

  // Do not render children (and thus the tasks layout/sidebar/header) until authenticated.
  if (status !== "authenticated") {
    return (
      <div className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-page-bg">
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

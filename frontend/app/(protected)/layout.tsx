"use client";

import { ProtectedRoute } from "@/lib/auth";

/**
 * Protected segment layout: does not render children (tasks layout/sidebar/header)
 * until the user is authenticated. Uses auth module for single source of truth.
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

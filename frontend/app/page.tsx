"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";

export default function Home() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    else if (status === "authenticated") router.replace("/tasks");
  }, [status, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-page-bg">
      <span className="loading loading-spinner loading-lg text-brand-green" />
    </main>
  );
}

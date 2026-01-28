"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) router.replace("/tasks");
    else router.replace("/login");
  }, [router]);
  return (
    <main className="flex min-h-screen items-center justify-center bg-page-bg">
      <span className="loading loading-spinner loading-lg text-brand-green" />
    </main>
  );
}

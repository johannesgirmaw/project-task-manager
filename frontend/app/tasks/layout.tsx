"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as authClient from "@/lib/api/clients/auth";

const navItems = [
  {
    href: "/tasks/dashboard",
    label: "Dashboard",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
        />
      </svg>
    ),
  },
  {
    href: "/tasks",
    label: "Tasks",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
        />
      </svg>
    ),
  },
  {
    href: "/tasks/settings",
    label: "Settings",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c-.94 1.543.826 3.31 2.37 2.37a1.724 1.724 0 002.572 1.065c.426 1.756 2.924 1.756 3.35 0a1.724 1.724 0 002.573-1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c-.94 1.543.826 3.31 2.37 2.37a1.724 1.724 0 002.572 1.065c.426 1.756 2.924 1.756 3.35 0"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
] as const;

function closeDrawer() {
  const input = document.getElementById(
    "admin-drawer",
  ) as HTMLInputElement | null;
  if (input) input.checked = false;
}

export default function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("token")) {
      router.replace("/login");
    }
  }, [router]);

  async function handleLogout() {
    try {
      await authClient.logout();
    } catch {
      /* ignore */
    }
    if (typeof window !== "undefined") localStorage.removeItem("token");
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="drawer lg:drawer-open min-h-screen bg-page-bg">
      <input id="admin-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col min-h-screen">
        {/* Top header — Jira-style: flat, light gray, global nav */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-border-light bg-content-card px-4 sm:px-6 lg:px-8 shadow-sm">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <label
              htmlFor="admin-drawer"
              className="btn btn-ghost btn-square drawer-button lg:hidden text-text-primary"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                className="h-5 w-5 stroke-current"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </label>
            <Link href="/tasks" className="flex shrink-0 items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-purple text-white">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </span>
              <span className="hidden text-base font-semibold text-text-primary sm:inline">
                Task Manager
              </span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/tasks"
              className="hidden rounded-lg bg-brand-green px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95 md:inline-flex items-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create
            </Link>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
      {/* Sidebar — Jira-style: crisp icons, Spaces section, active = solid purple */}
      <div className="drawer-side z-30">
        <label
          htmlFor="admin-drawer"
          className="drawer-overlay"
          aria-label="Close sidebar"
        />
        <aside className="flex min-h-full w-64 flex-col border-r border-border-light bg-[#FAFBFC]">
          <div className="flex flex-col gap-1 border-b border-border-light px-3 py-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              For you
            </p>
            <ul className="mt-1 space-y-0.5">
              {navItems.map(({ href, label, icon }) => {
                const isActive =
                  pathname === href ||
                  (href !== "/tasks" && pathname.startsWith(href));
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={closeDrawer}
                      className={`flex items-center gap-3 rounded-md py-2 px-3 text-sm transition-colors ${
                        isActive
                          ? "bg-brand-purple text-white font-medium"
                          : "text-text-secondary hover:bg-white hover:text-text-primary"
                      }`}
                    >
                      {icon}
                      <span>{label}</span>
                      {isActive && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="ml-auto h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="flex flex-1 flex-col border-b border-border-light px-3 py-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Spaces
            </p>
            <p className="mt-2 px-3 text-xs text-text-muted">Recent</p>
            <ul className="mt-1 space-y-0.5">
              <li>
                <Link
                  href="/tasks"
                  onClick={closeDrawer}
                  className="flex items-center gap-3 rounded-md py-2 px-3 text-sm text-text-secondary transition-colors hover:bg-white hover:text-text-primary"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-purple/10 text-brand-purple">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </span>
                  <span className="truncate">Task Manager</span>
                </Link>
              </li>
            </ul>
            <Link
              href="/tasks"
              onClick={closeDrawer}
              className="mt-2 px-3 text-xs font-medium text-brand-purple hover:underline"
            >
              More spaces
            </Link>
          </div>
          <div className="border-t border-border-light px-3 py-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md py-2 px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                />
              </svg>
              Log out
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

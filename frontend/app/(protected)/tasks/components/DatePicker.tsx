 "use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface DatePickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

function toISODateString(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseISODate(value: string | null): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map((v) => Number(v));
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  // Basic guard against invalid dates like 2026-02-31
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function DatePicker({ label, value, onChange, placeholder, className }: DatePickerProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const initialDate = useMemo(() => parseISODate(value) ?? new Date(), [value]);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-based
  const [activeDate, setActiveDate] = useState<Date | null>(initialDate);

  useEffect(() => {
    const parsed = parseISODate(value);
    if (!parsed) return;
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [value]);

  // Close on Escape from anywhere
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node | null;
      if (!target) return;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const selectedDate = parseISODate(value);
  const selectedLabel = selectedDate
    ? selectedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  const weeks = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startDay = firstOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startDay; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push(new Date(viewYear, viewMonth, d));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    const rows: (Date | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [viewYear, viewMonth]);

  function goPrevMonth() {
    setViewMonth((prev) => {
      if (prev === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  }

  function goNextMonth() {
    setViewMonth((prev) => {
      if (prev === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  }

  function goToMonth(year: number, monthIndex: number) {
    setViewYear(year);
    setViewMonth(monthIndex);
  }

  function handleSelectDate(date: Date) {
    onChange(toISODateString(date));
    setActiveDate(date);
    setOpen(false);
    // Return focus to trigger for accessibility
    triggerRef.current?.focus();
  }

  function moveActiveByDays(days: number) {
    const base = activeDate ?? new Date();
    const next = new Date(base);
    next.setDate(base.getDate() + days);
    setActiveDate(next);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function handleGridKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!open) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      moveActiveByDays(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveActiveByDays(-1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveActiveByDays(7);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveActiveByDays(-7);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      goNextMonth();
    } else if (e.key === "PageUp") {
      e.preventDefault();
      goPrevMonth();
    } else if (e.key === "Home") {
      e.preventDefault();
      const firstOfMonth = new Date(viewYear, viewMonth, 1);
      setActiveDate(firstOfMonth);
    } else if (e.key === "End") {
      e.preventDefault();
      const lastOfMonth = new Date(viewYear, viewMonth + 1, 0);
      setActiveDate(lastOfMonth);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (activeDate) {
        handleSelectDate(activeDate);
      }
    }
  }

  return (
    <div className={`relative inline-flex flex-col gap-1 text-sm ${className ?? ""}`}>
      {label && (
        <span className="text-xs font-medium uppercase tracking-wide text-text-muted">
          {label}
        </span>
      )}
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-lg border border-border-light bg-white px-3 py-1.5 text-xs font-medium text-text-primary shadow-sm hover:border-brand-purple/60 hover:bg-page-bg focus:outline-none focus:ring-2 focus:ring-brand-purple/30"
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-purple/10 text-brand-purple">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7V5m8 2V5m-9 8h10M5 21h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v11a2 2 0 002 2z"
            />
          </svg>
        </span>
        <span className="min-w-[120px] text-left text-[11px] text-text-primary">
          {selectedLabel || (
            <span className="text-text-muted">
              {placeholder ?? "Select date"}
            </span>
          )}
        </span>
        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            className="ml-auto rounded-md p-1 text-[10px] text-text-muted hover:bg-page-bg"
            aria-label="Clear date"
          >
            ✕
          </button>
        )}
      </button>

      {open && (
        <div
          ref={popoverRef}
          className="absolute left-0 z-[9999] mt-1 w-72 rounded-2xl border border-border-light bg-content-card shadow-xl"
          role="dialog"
          aria-label="Choose date"
        >
          <div className="flex items-center justify-between px-3 pt-3 pb-2">
            <button
              type="button"
              onClick={goPrevMonth}
              className="btn btn-ghost btn-xs rounded-full px-2 text-text-muted"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <select
                className="rounded-md border border-border-light bg-transparent px-2 py-1 text-xs font-semibold text-text-primary focus:outline-none focus:ring-1 focus:ring-brand-purple/40"
                value={viewMonth}
                onChange={(e) => goToMonth(viewYear, Number(e.target.value))}
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>
              <select
                className="rounded-md border border-border-light bg-transparent px-2 py-1 text-xs font-semibold text-text-primary focus:outline-none focus:ring-1 focus:ring-brand-purple/40"
                value={viewYear}
                onChange={(e) => goToMonth(Number(e.target.value), viewMonth)}
              >
                {Array.from({ length: 21 }).map((_, i) => {
                  const year = new Date().getFullYear() - 10 + i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
            </div>
            <button
              type="button"
              onClick={goNextMonth}
              className="btn btn-ghost btn-xs rounded-full px-2 text-text-muted"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="px-3 pb-3">
            <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-medium uppercase tracking-wide text-text-muted">
              {WEEKDAY_LABELS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div
              className="grid grid-cols-7 gap-1 text-[11px] outline-none"
              role="grid"
              tabIndex={0}
              onKeyDown={handleGridKeyDown}
            >
              {weeks.map((week, wi) =>
                week.map((day, di) => {
                  if (!day) {
                    return (
                      <div key={`${wi}-${di}`} className="h-8 rounded-md" />
                    );
                  }
                  const isSelected =
                    selectedDate &&
                    day.getFullYear() === selectedDate.getFullYear() &&
                    day.getMonth() === selectedDate.getMonth() &&
                    day.getDate() === selectedDate.getDate();
                  const isToday = (() => {
                    const now = new Date();
                    return (
                      day.getFullYear() === now.getFullYear() &&
                      day.getMonth() === now.getMonth() &&
                      day.getDate() === now.getDate()
                    );
                  })();
                  const isActive =
                    activeDate &&
                    day.getFullYear() === activeDate.getFullYear() &&
                    day.getMonth() === activeDate.getMonth() &&
                    day.getDate() === activeDate.getDate();

                  return (
                    <button
                      key={`${wi}-${di}`}
                      type="button"
                      onClick={() => handleSelectDate(day)}
                      className={[
                        "h-8 rounded-md transition-colors",
                        "hover:bg-brand-purple/10 hover:text-brand-purple",
                        isSelected
                          ? "bg-brand-purple text-white shadow-sm"
                          : "bg-transparent text-text-primary",
                        !isSelected && isToday
                          ? "border border-brand-purple/50"
                          : "",
                        !isSelected && isActive ? "ring-1 ring-brand-purple/60" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      role="gridcell"
                      aria-selected={isSelected}
                      aria-label={day.toDateString()}
                    >
                      {day.getDate()}
                    </button>
                  );
                })
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-text-muted">
              <button
                type="button"
                className="btn btn-ghost btn-xs rounded-lg px-2 text-[11px] text-text-muted hover:bg-page-bg"
                onClick={() => {
                  const today = new Date();
                  handleSelectDate(today);
                  goToMonth(today.getFullYear(), today.getMonth());
                }}
              >
                Today
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs rounded-lg px-2 text-[11px] text-text-muted hover:bg-page-bg"
                onClick={() => {
                  onChange("");
                  setActiveDate(null);
                }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { nightsBetween } from "@/lib/dates";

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

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseIsoDate(value: string): { year: number; month: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) - 1 };
}

function formatShortDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return "Select";
  const monthIdx = Number(m[2]) - 1;
  const day = Number(m[3]);
  const shortMonth = MONTH_NAMES[monthIdx]?.slice(0, 3) ?? m[2];
  return `${shortMonth} ${day}`;
}

export function CustomDateRangePicker({
  id,
  checkIn,
  checkOut,
  min,
  onChange,
  ariaLabel = "Select stay dates",
  className,
}: {
  id?: string;
  checkIn: string;
  checkOut: string;
  min?: string;
  onChange: (next: { checkIn: string; checkOut: string }) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const [selectingEnd, setSelectingEnd] = useState(false);

  const initial = parseIsoDate(checkIn) ??
    parseIsoDate(min ?? "") ?? { year: 2026, month: 11 };
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSelectingEnd(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSelectingEnd(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: Array<{ day: number | null; iso: string }> = [];
    for (let i = 0; i < firstDay; i += 1) {
      list.push({ day: null, iso: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({ day: d, iso: toIsoDate(viewYear, viewMonth, d) });
    }
    return list;
  }, [viewMonth, viewYear]);

  const nights =
    checkIn && checkOut && checkOut > checkIn
      ? nightsBetween(checkIn, checkOut)
      : 0;

  function toggle() {
    if (!open) {
      const parsed = parseIsoDate(checkIn) ?? parseIsoDate(min ?? "");
      if (parsed) {
        setViewYear(parsed.year);
        setViewMonth(parsed.month);
      }
      if (rootRef.current) {
        const rect = rootRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        setDropUp(spaceBelow < 360 && rect.top > spaceBelow);
      }
      setSelectingEnd(false);
    }
    setOpen((prev) => !prev);
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleDayClick(iso: string) {
    if (!selectingEnd || !checkIn || iso <= checkIn) {
      onChange({ checkIn: iso, checkOut: "" });
      setSelectingEnd(true);
      return;
    }
    onChange({ checkIn, checkOut: iso });
    setSelectingEnd(false);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={ariaLabel}
        onClick={toggle}
        className="flex h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-mt-line bg-mt-surface px-3.5 text-left text-[13.5px] font-medium text-mt-ink transition-colors hover:border-mt-ink/40 focus-visible:outline-2 focus-visible:outline-mt-burgundy"
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <span className="truncate">
            {checkIn && checkOut
              ? `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`
              : checkIn
                ? `${formatShortDate(checkIn)} – Check-out`
                : "Select stay dates"}
          </span>
          {nights > 0 ? (
            <span className="shrink-0 rounded-full bg-mt-rose-soft px-2 py-0.5 text-[11px] font-semibold text-mt-burgundy">
              {nights}n
            </span>
          ) : null}
        </span>
        <CalendarDays className="size-4 shrink-0 text-mt-muted" aria-hidden />
      </button>

      {open ? (
        <div
          id={panelId}
          className={cn(
            "absolute left-0 z-50 w-[304px] max-w-[calc(100vw-32px)] rounded-[16px] border border-mt-line bg-mt-surface p-4 text-mt-ink shadow-[0_20px_50px_rgba(28,23,23,0.14)]",
            dropUp ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]",
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] border border-mt-line bg-mt-bg text-mt-ink transition-colors hover:border-mt-burgundy hover:text-mt-burgundy"
            >
              <ChevronLeft className="size-3.5" aria-hidden />
            </button>
            <span className="font-[family-name:var(--font-brand)] text-[12px] font-bold tracking-[0.1em] text-mt-ink uppercase">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] border border-mt-line bg-mt-bg text-mt-ink transition-colors hover:border-mt-burgundy hover:text-mt-burgundy"
            >
              <ChevronRight className="size-3.5" aria-hidden />
            </button>
          </div>

          <div className="mb-1.5 grid grid-cols-7 gap-[3px] text-center text-[10.5px] font-semibold text-mt-muted">
            {WEEKDAYS.map((day) => (
              <span key={day} className="pb-1.5">
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-[3px]">
            {cells.map((cell) => {
              if (cell.day === null) {
                return <span key={cell.iso} className="h-[34px]" />;
              }
              const disabled = Boolean(min && cell.iso < min);
              const isStart = cell.iso === checkIn;
              const isEnd = cell.iso === checkOut;
              const isEdge = isStart || isEnd;
              const inRange =
                Boolean(checkIn && checkOut) &&
                cell.iso > checkIn &&
                cell.iso < checkOut;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleDayClick(cell.iso)}
                  className={cn(
                    "flex h-[34px] w-full items-center justify-center text-[12.5px] font-medium transition-colors",
                    isEdge
                      ? "cursor-pointer rounded-[8px] bg-mt-burgundy font-semibold text-white"
                      : inRange
                        ? "cursor-pointer rounded-[4px] bg-mt-burgundy/10 font-medium text-mt-burgundy"
                        : disabled
                          ? "cursor-default rounded-[8px] text-mt-ink opacity-30"
                          : "cursor-pointer rounded-[8px] text-mt-ink hover:bg-mt-bg-alt",
                  )}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-mt-line pt-2.5 text-[11.5px] text-mt-muted">
            <span>
              {selectingEnd
                ? "Select check-out date"
                : nights > 0
                  ? `${nights} ${nights === 1 ? "night" : "nights"} selected`
                  : "Select check-in date"}
            </span>
            <span className="font-medium text-mt-burgundy">
              {nights > 0
                ? `${formatShortDate(checkIn)} → ${formatShortDate(checkOut)}`
                : "Direct rates"}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

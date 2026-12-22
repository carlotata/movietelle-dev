"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Search, SlidersHorizontal, X } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { CustomDateRangePicker } from "@/components/ui/custom-date-range-picker";
import { CustomSelect } from "@/components/ui/custom-select";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { usePublicHref } from "@/hooks/use-public-href";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import { addDays, nightsBetween } from "@/lib/dates";

const ADULT_OPTIONS = [1, 2, 3, 4, 5, 6].map((count) => ({
  value: String(count),
  label: `${count} ${count === 1 ? "adult" : "adults"}`,
}));

const CHILD_OPTIONS = [0, 1, 2, 3, 4].map((count) => ({
  value: String(count),
  label:
    count === 0
      ? "0 children"
      : `${count} ${count === 1 ? "child" : "children"}`,
}));

export function PublicHeaderSearch({
  mode = "availability",
  initial,
  placeholder = "Search stays…",
  className,
}: {
  mode?: "availability" | "marketplace";
  initial?: {
    property?: string;
    location?: string;
    checkIn?: string;
    checkOut?: string;
    adults?: number;
    children?: number;
  };
  placeholder?: string;
  className?: string;
}) {
  const router = useRouter();
  const publicHref = usePublicHref();
  const today = useToday();
  const { data } = useAppData();

  const [open, setOpen] = useState(false);
  const [property, setProperty] = useState(initial?.property ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? "");
  const [adults, setAdults] = useState(initial?.adults ?? 2);
  const [children, setChildren] = useState(initial?.children ?? 0);
  const [error, setError] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const effectiveCheckIn = checkIn || (today ? addDays(today, 1) : "");
  const effectiveCheckOut = checkOut || (today ? addDays(today, 3) : "");
  const nights =
    effectiveCheckIn && effectiveCheckOut && effectiveCheckOut > effectiveCheckIn
      ? nightsBetween(effectiveCheckIn, effectiveCheckOut)
      : 0;

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const propertyOptions = [
    { value: "", label: "Any property" },
    ...data.properties.map((p) => ({
      value: p.slug,
      label: `${p.name} · ${p.city}`,
    })),
  ];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveCheckIn || !effectiveCheckOut) {
      setError("Choose check-in and check-out dates.");
      return;
    }
    if (effectiveCheckOut <= effectiveCheckIn) {
      setError("Check-out must be after check-in.");
      return;
    }
    const params = new URLSearchParams();
    params.set("checkIn", effectiveCheckIn);
    params.set("checkOut", effectiveCheckOut);
    params.set("adults", String(adults));
    params.set("children", String(children));

    if (mode === "marketplace") {
      if (location.trim()) params.set("q", location.trim());
      setOpen(false);
      router.push(`/explore/search?${params.toString()}`);
      return;
    }

    if (property) params.set("property", property);
    setOpen(false);
    router.push(publicHref(`/search?${params.toString()}`));
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-[38px] w-full min-w-[210px] cursor-pointer items-center justify-between gap-2.5 rounded-[10px] border border-mt-line bg-mt-surface px-3 text-[13px] text-mt-muted transition-colors hover:border-mt-ink/40 hover:text-mt-ink sm:w-[240px]"
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <Search className="size-3.5 shrink-0 text-mt-burgundy" aria-hidden />
          <span className="truncate font-medium text-mt-ink/85">
            {placeholder}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-mt-muted">
          {nights > 0 ? (
            <span className="rounded-full bg-mt-rose-soft px-1.5 py-0.5 font-semibold text-mt-burgundy">
              {nights}n
            </span>
          ) : null}
          <SlidersHorizontal className="size-3.5" aria-hidden />
        </span>
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute top-[calc(100%+8px)] right-0 z-50 w-[min(92vw,360px)] rounded-[14px] border border-mt-line bg-mt-surface p-4 text-left shadow-[0_18px_44px_rgba(28,23,23,0.14)]"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-mt-rose-ink uppercase">
              {mode === "marketplace" ? "Search all hosts" : "Check availability"}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close search"
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] border border-mt-line text-mt-muted transition-colors hover:border-mt-ink/40 hover:text-mt-ink"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {mode === "marketplace" ? (
              <Field label="Where" htmlFor={`${panelId}-location`}>
                <Input
                  id={`${panelId}-location`}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or property"
                  className="h-[40px] rounded-[10px] border-mt-line bg-mt-surface text-[13px]"
                />
              </Field>
            ) : (
              <Field label="Where" htmlFor={`${panelId}-property`}>
                <CustomSelect
                  id={`${panelId}-property`}
                  value={property}
                  onChange={setProperty}
                  options={propertyOptions}
                  ariaLabel="Select property"
                />
              </Field>
            )}

            <Field label="Stay dates" htmlFor={`${panelId}-dates`}>
              <CustomDateRangePicker
                id={`${panelId}-dates`}
                checkIn={effectiveCheckIn}
                checkOut={effectiveCheckOut}
                min={today || undefined}
                onChange={({ checkIn: nextIn, checkOut: nextOut }) => {
                  setCheckIn(nextIn);
                  setCheckOut(nextOut);
                  setError("");
                }}
                ariaLabel="Select stay dates"
              />
            </Field>

            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Adults" htmlFor={`${panelId}-adults`}>
                <CustomSelect
                  id={`${panelId}-adults`}
                  value={String(adults)}
                  onChange={(v) => setAdults(Number(v))}
                  options={ADULT_OPTIONS}
                  ariaLabel="Adults"
                />
              </Field>
              <Field label="Children" htmlFor={`${panelId}-children`}>
                <CustomSelect
                  id={`${panelId}-children`}
                  value={String(children)}
                  onChange={(v) => setChildren(Number(v))}
                  options={CHILD_OPTIONS}
                  ariaLabel="Children"
                />
              </Field>
            </div>

            {error ? (
              <p role="alert" className="text-xs font-medium text-danger">
                {error}
              </p>
            ) : null}

            <div className="flex items-center justify-between border-t border-mt-line/70 pt-3">
              <span className="flex items-center gap-1.5 text-[11.5px] text-mt-muted">
                <CalendarDays className="size-3.5 text-mt-burgundy" aria-hidden />
                {nights > 0 ? `${nights} nights` : "Pick dates"} ·{" "}
                {adults + children} guests
              </span>
              <Button
                type="submit"
                variant="primary"
                className="h-[38px] rounded-[10px] px-4 text-[13px] font-semibold"
              >
                <Search className="size-3.5" aria-hidden />
                Search
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { CustomDateRangePicker } from "@/components/ui/custom-date-range-picker";
import { CustomSelect } from "@/components/ui/custom-select";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToday } from "@/hooks/use-today";
import { addDays, nightsBetween } from "@/lib/dates";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type MarketplaceExploreSearchDefaults = {
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  location?: string;
  maxTotal?: string;
};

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

export function MarketplaceExploreSearch({
  className,
  defaultValues,
}: {
  className?: string;
  defaultValues?: MarketplaceExploreSearchDefaults;
}) {
  const router = useRouter();
  const today = useToday();
  const [checkIn, setCheckIn] = useState(defaultValues?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(defaultValues?.checkOut ?? "");
  const [adults, setAdults] = useState(defaultValues?.adults ?? 2);
  const [children, setChildren] = useState(defaultValues?.children ?? 0);
  const [location, setLocation] = useState(defaultValues?.location ?? "");
  const [maxTotal, setMaxTotal] = useState(defaultValues?.maxTotal ?? "");
  const [error, setError] = useState("");

  const effectiveCheckIn = checkIn || (today ? addDays(today, 1) : "");
  const effectiveCheckOut = checkOut || (today ? addDays(today, 3) : "");
  const nights =
    effectiveCheckIn && effectiveCheckOut && effectiveCheckOut > effectiveCheckIn
      ? nightsBetween(effectiveCheckIn, effectiveCheckOut)
      : 0;
  const totalGuests = adults + children;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveCheckIn || !effectiveCheckOut) {
      setError("Choose your check-in and check-out dates.");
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
    if (location.trim()) {
      params.set("q", location.trim());
    }
    const budget = Number(maxTotal);
    if (maxTotal.trim() && Number.isFinite(budget) && budget > 0) {
      params.set("maxTotal", String(Math.round(budget)));
    }
    router.push(`/explore/search?${params.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className={`grid gap-3 rounded-[16px] border border-mt-line bg-mt-surface p-4 shadow-[0_10px_30px_rgba(28,23,23,0.05)] sm:p-5 ${className ?? ""}`}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-end">
        <Field
          label="Where"
          htmlFor="explore-location"
          className="lg:min-w-0 lg:flex-[1.15]"
        >
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-mt-muted"
              aria-hidden
            />
            <Input
              id="explore-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="City or property"
              className="h-[42px] rounded-[10px] border-mt-line bg-mt-surface pl-9 text-[13.5px] font-medium text-mt-ink"
            />
          </div>
        </Field>
        <Field
          label="Stay dates"
          htmlFor="explore-stay-dates"
          required
          className="lg:min-w-0 lg:flex-[1.35]"
        >
          <CustomDateRangePicker
            id="explore-stay-dates"
            checkIn={effectiveCheckIn}
            checkOut={effectiveCheckOut}
            min={today || undefined}
            onChange={({ checkIn: nextIn, checkOut: nextOut }) => {
              setCheckIn(nextIn);
              setCheckOut(nextOut);
              setError("");
            }}
            ariaLabel="Select check-in and check-out dates"
          />
        </Field>
        <Field
          label="Adults"
          htmlFor="explore-adults"
          className="lg:w-[132px] lg:shrink-0"
        >
          <CustomSelect
            id="explore-adults"
            value={String(adults)}
            onChange={(next) => setAdults(Number(next))}
            options={ADULT_OPTIONS}
            ariaLabel="Number of adults"
          />
        </Field>
        <Field
          label="Children"
          htmlFor="explore-children"
          className="lg:w-[138px] lg:shrink-0"
        >
          <CustomSelect
            id="explore-children"
            value={String(children)}
            onChange={(next) => setChildren(Number(next))}
            options={CHILD_OPTIONS}
            ariaLabel="Number of children"
          />
        </Field>
        <Field
          label="Max budget (PHP)"
          htmlFor="explore-max-total"
          className="lg:w-[140px] lg:shrink-0"
        >
          <Input
            id="explore-max-total"
            type="number"
            min={0}
            step={100}
            value={maxTotal}
            onChange={(event) => setMaxTotal(event.target.value)}
            placeholder="Any"
            className="h-[42px] rounded-[10px] border-mt-line bg-mt-surface text-[13.5px] font-medium text-mt-ink"
          />
        </Field>
        <Button
          type="submit"
          variant="primary"
          className="h-[42px] w-full rounded-[10px] px-5 text-[13.5px] font-semibold sm:col-span-2 lg:w-auto lg:shrink-0"
        >
          <Search className="size-4" aria-hidden />
          Search all hosts
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px] text-mt-muted">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 font-medium text-mt-ink">
            <CalendarDays className="size-3.5 text-mt-burgundy" aria-hidden />
            {nights > 0
              ? `${nights} ${nights === 1 ? "night" : "nights"} stay`
              : "Select stay dates"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden />
            {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
          </span>
        </p>
        {error ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  );
}

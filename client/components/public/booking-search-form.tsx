"use client";

import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { CustomDateRangePicker } from "@/components/ui/custom-date-range-picker";
import { CustomSelect } from "@/components/ui/custom-select";
import { Field } from "@/components/ui/field";
import { usePublicHref } from "@/hooks/use-public-href";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import { addDays, nightsBetween } from "@/lib/dates";
import { CalendarDays, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface BookingSearchValues {
  property: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
}

function searchHref(values: BookingSearchValues): string {
  const params = new URLSearchParams();
  if (values.property) params.set("property", values.property);
  params.set("checkIn", values.checkIn);
  params.set("checkOut", values.checkOut);
  params.set("adults", String(values.adults));
  params.set("children", String(values.children));
  return `/search?${params.toString()}`;
}

const ADULT_OPTIONS = [1, 2, 3, 4, 5, 6].map((count) => ({
  value: String(count),
  label: `${count} ${count === 1 ? "adult" : "adults"}`,
}));

const CHILD_OPTIONS = [0, 1, 2, 3, 4].map((count) => ({
  value: String(count),
  label: count === 0 ? "0 children" : `${count} ${count === 1 ? "child" : "children"}`,
}));

export function BookingSearchForm({
  initial,
  variant = "card",
  submitLabel = "Check availability",
  className,
}: {
  initial?: Partial<BookingSearchValues>;
  variant?: "hero" | "card" | "inline";
  submitLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const publicHref = usePublicHref();
  const today = useToday();
  const { data } = useAppData();
  const [values, setValues] = useState<BookingSearchValues>({
    property: initial?.property ?? "",
    checkIn: initial?.checkIn ?? "",
    checkOut: initial?.checkOut ?? "",
    adults: initial?.adults ?? 2,
    children: initial?.children ?? 0,
  });
  const [error, setError] = useState("");
  const effectiveValues: BookingSearchValues = {
    ...values,
    checkIn: values.checkIn || (today ? addDays(today, 1) : ""),
    checkOut: values.checkOut || (today ? addDays(today, 3) : ""),
  };

  const propertyOptions = [
    { value: "", label: "Any property" },
    ...data.properties.map((property) => ({
      value: property.slug,
      label: `${property.name} · ${property.city}`,
    })),
  ];

  const nights =
    effectiveValues.checkIn &&
    effectiveValues.checkOut &&
    effectiveValues.checkOut > effectiveValues.checkIn
      ? nightsBetween(effectiveValues.checkIn, effectiveValues.checkOut)
      : 0;
  const totalGuests = values.adults + values.children;

  const update = <K extends keyof BookingSearchValues>(
    key: K,
    value: BookingSearchValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!effectiveValues.checkIn || !effectiveValues.checkOut) {
      setError("Choose your check-in and check-out dates.");
      return;
    }
    if (effectiveValues.checkOut <= effectiveValues.checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }
    if (today && effectiveValues.checkIn < today) {
      setError("Check-in cannot be in the past.");
      return;
    }
    router.push(publicHref(searchHref(effectiveValues)));
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Search room availability"
      className={cn(
        "grid gap-3",
        variant === "hero" &&
          "rounded-[16px] border border-mt-line bg-mt-surface p-4 shadow-raised sm:p-5",
        variant === "card" &&
          "rounded-[16px] border border-mt-line bg-mt-surface p-4 shadow-[0_10px_30px_rgba(28,23,23,0.05)] sm:p-5",
        className,
      )}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-end">
        <Field
          label="Where"
          htmlFor="search-property"
          className="lg:min-w-0 lg:flex-[1.2]"
        >
          <CustomSelect
            id="search-property"
            value={values.property}
            onChange={(next) => update("property", next)}
            options={propertyOptions}
            ariaLabel="Select property"
          />
        </Field>
        <Field
          label="Stay dates"
          htmlFor="search-stay-dates"
          className="lg:min-w-0 lg:flex-[1.4]"
        >
          <CustomDateRangePicker
            id="search-stay-dates"
            checkIn={effectiveValues.checkIn}
            checkOut={effectiveValues.checkOut}
            min={today || undefined}
            onChange={({ checkIn, checkOut }) => {
              setValues((current) => ({ ...current, checkIn, checkOut }));
              setError("");
            }}
            ariaLabel="Select check-in and check-out dates"
          />
        </Field>
        <Field
          label="Adults"
          htmlFor="search-adults"
          className="lg:w-[140px] lg:shrink-0"
        >
          <CustomSelect
            id="search-adults"
            value={String(values.adults)}
            onChange={(next) => update("adults", Number(next))}
            options={ADULT_OPTIONS}
            ariaLabel="Number of adults"
          />
        </Field>
        <Field
          label="Children"
          htmlFor="search-children"
          className="lg:w-[146px] lg:shrink-0"
        >
          <CustomSelect
            id="search-children"
            value={String(values.children)}
            onChange={(next) => update("children", Number(next))}
            options={CHILD_OPTIONS}
            ariaLabel="Number of children"
          />
        </Field>
        <Button
          type="submit"
          variant="primary"
          className="h-[42px] w-full rounded-[10px] px-5 text-[13.5px] font-semibold sm:col-span-2 lg:w-auto lg:shrink-0"
        >
          <Search className="size-4" aria-hidden />
          {submitLabel}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px] text-mt-muted">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 font-medium text-mt-ink">
            <CalendarDays className="size-3.5 text-mt-burgundy" aria-hidden />
            {nights > 0
              ? `${nights} ${nights === 1 ? "night" : "nights"} stay`
              : "Select check-in & check-out"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden />
            {totalGuests} {totalGuests === 1 ? "guest" : "guests"} · Instant
            confirmation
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

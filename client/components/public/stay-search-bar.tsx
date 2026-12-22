"use client";

import { Button } from "@/components/ui/button";
import { CustomDateRangePicker } from "@/components/ui/custom-date-range-picker";
import { CustomSelect } from "@/components/ui/custom-select";
import { cn } from "@/lib/cn";
import { nightsBetween } from "@/lib/dates";
import { CalendarDays, SlidersHorizontal, Users } from "lucide-react";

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

export interface StaySearchBarProps {
  idPrefix: string;
  ariaLabel: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  whereField: React.ReactNode;
  whereLabel?: string;
  whereHtmlFor: string;
  checkIn: string;
  checkOut: string;
  minDate?: string;
  datesRequired?: boolean;
  onDatesChange: (next: { checkIn: string; checkOut: string }) => void;
  adults: number;
  onAdultsChange: (adults: number) => void;
  childrenCount: number;
  onChildrenChange: (children: number) => void;
  extraField?: React.ReactNode;
  submitLabel: string;
  summaryNote?: string;
  error?: string;
  variant?: "hero" | "card" | "inline";
  className?: string;
}

export function StaySearchBar({
  idPrefix,
  ariaLabel,
  onSubmit,
  whereField,
  whereLabel = "Where",
  whereHtmlFor,
  checkIn,
  checkOut,
  minDate,
  datesRequired = false,
  onDatesChange,
  adults,
  onAdultsChange,
  childrenCount,
  onChildrenChange,
  extraField,
  submitLabel,
  summaryNote,
  error,
  variant = "card",
  className,
}: StaySearchBarProps) {
  const nights =
    checkIn && checkOut && checkOut > checkIn
      ? nightsBetween(checkIn, checkOut)
      : 0;
  const totalGuests = adults + childrenCount;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={ariaLabel}
      className={cn("grid gap-2.5", className)}
    >
      <div
        className={cn(
          "grid gap-3 rounded-[12px] border border-mt-line bg-mt-surface p-3.5 sm:grid-cols-2 lg:flex lg:items-end lg:gap-3",
          variant === "hero" && "shadow-raised",
        )}
      >
        <div className="min-w-0 lg:flex-[1.2]">
          <label
            htmlFor={whereHtmlFor}
            className="mb-1 block text-[11px] font-medium text-mt-muted"
          >
            {whereLabel}
          </label>
          {whereField}
        </div>

        <div className="min-w-0 lg:flex-[1.35]">
          <label
            htmlFor={`${idPrefix}-stay-dates`}
            className="mb-1 block text-[11px] font-medium text-mt-muted"
          >
            Stay dates{datesRequired ? " *" : ""}
          </label>
          <CustomDateRangePicker
            id={`${idPrefix}-stay-dates`}
            checkIn={checkIn}
            checkOut={checkOut}
            min={minDate}
            onChange={onDatesChange}
            ariaLabel="Select check-in and check-out dates"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:col-span-2 lg:col-span-1 lg:flex lg:shrink-0 lg:items-end lg:gap-2.5">
          <div className="lg:w-[120px]">
            <label
              htmlFor={`${idPrefix}-adults`}
              className="mb-1 block text-[11px] font-medium text-mt-muted"
            >
              Adults
            </label>
            <CustomSelect
              id={`${idPrefix}-adults`}
              value={String(adults)}
              onChange={(next) => onAdultsChange(Number(next))}
              options={ADULT_OPTIONS}
              ariaLabel="Number of adults"
            />
          </div>
          <div className="lg:w-[126px]">
            <label
              htmlFor={`${idPrefix}-children`}
              className="mb-1 block text-[11px] font-medium text-mt-muted"
            >
              Children
            </label>
            <CustomSelect
              id={`${idPrefix}-children`}
              value={String(childrenCount)}
              onChange={(next) => onChildrenChange(Number(next))}
              options={CHILD_OPTIONS}
              ariaLabel="Number of children"
            />
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-1 lg:shrink-0">
          <Button
            type="submit"
            variant="primary"
            className="h-[42px] w-full rounded-[10px] px-5 text-[13.5px] font-semibold lg:w-auto lg:min-w-[136px]"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden />
            {submitLabel}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2 text-[12px] text-mt-muted">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 font-medium text-mt-ink">
            <CalendarDays className="size-3.5 text-mt-burgundy" aria-hidden />
            {nights > 0
              ? `${nights} ${nights === 1 ? "night" : "nights"} stay`
              : "Select check-in & check-out"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden />
            {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
            {summaryNote ? ` · ${summaryNote}` : ""}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {extraField}
          {error ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}

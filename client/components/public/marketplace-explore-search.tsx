"use client";

import { StaySearchBar } from "@/components/public/stay-search-bar";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToday } from "@/hooks/use-today";
import { addDays } from "@/lib/dates";
import { MapPin } from "lucide-react";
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
    if (today && effectiveCheckIn < today) {
      setError("Check-in cannot be in the past.");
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
    <StaySearchBar
      idPrefix="explore"
      ariaLabel="Search marketplace stays"
      onSubmit={submit}
      whereLabel="Where"
      whereHtmlFor="explore-location"
      whereField={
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
      }
      checkIn={effectiveCheckIn}
      checkOut={effectiveCheckOut}
      minDate={today || undefined}
      datesRequired
      onDatesChange={({ checkIn: nextIn, checkOut: nextOut }) => {
        setCheckIn(nextIn);
        setCheckOut(nextOut);
        setError("");
      }}
      adults={adults}
      onAdultsChange={setAdults}
      childrenCount={children}
      onChildrenChange={setChildren}
      extraField={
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
      }
      submitLabel="Search all hosts"
      error={error}
      className={className}
    />
  );
}

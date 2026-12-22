"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { MobileSearchSheet } from "@/components/layout/public/mobile-search-sheet";
import { cn } from "@/lib/cn";

const HERO_SUITES = [
  {
    id: "cinema-suite",
    label: "Signature Cinema Suite · Cebu IT Park",
    image: "/images/movietelle/it-park-cinema-suite.jpg",
  },
  {
    id: "main-suite",
    label: "Main Suite · Maribago, Mactan",
    image: "/images/movietelle/suite-bedroom.jpg",
  },
  {
    id: "bunk-loft",
    label: "Bunk Loft · Lapu-Lapu",
    image: "/images/movietelle/lapu-lapu-bunk-loft.jpg",
  },
  {
    id: "soaking-bath",
    label: "Private Soaking Bath · Cebu City",
    image: "/images/movietelle/bathroom-bathtub.jpg",
  },
] as const;

function fmtShortDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function sameDay(a: Date | null, b: Date | null) {
  return (
    Boolean(a && b) &&
    a!.getFullYear() === b!.getFullYear() &&
    a!.getMonth() === b!.getMonth() &&
    a!.getDate() === b!.getDate()
  );
}

export function MovietelleHero() {
  const router = useRouter();
  const { data } = useAppData();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [thumbsHovered, setThumbsHovered] = useState(false);

  const [propertyId, setPropertyId] = useState("all");
  const [checkin, setCheckin] = useState(() => new Date(2026, 11, 23));
  const [checkout, setCheckout] = useState(() => new Date(2026, 11, 25));
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11);
  const [pickingCheckout, setPickingCheckout] = useState(false);
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);

  const [openField, setOpenField] = useState<
    "where" | "checkin" | "guests" | null
  >(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const dockRef = useRef<HTMLFormElement>(null);
  const fadeTimerRef = useRef<number | null>(null);

  function goToSlide(nextIdx: number) {
    const normalized = (nextIdx + HERO_SUITES.length) % HERO_SUITES.length;
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    setIsFading(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setActiveSlide(normalized);
      setIsFading(false);
    }, 170);
  }

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const id = window.setInterval(() => {
      if (!thumbsHovered) {
        setActiveSlide((prev) => (prev + 1) % HERO_SUITES.length);
      }
    }, 6000);
    return () => window.clearInterval(id);
  }, [thumbsHovered]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!openField) return;
    const onOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpenField(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenField(null);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [openField]);

  const current = HERO_SUITES[activeSlide] ?? HERO_SUITES[0];
  const selectedProperty = data.properties.find((p) => p.id === propertyId);
  const totalGuests = adults + childrenCount;
  const nights = Math.max(
    1,
    Math.round((checkout.getTime() - checkin.getTime()) / 86400000),
  );

  const calendarCells = useMemo(() => {
    const first = new Date(calYear, calMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const minDate = new Date(2026, 11, 22);
    const blanks = Array.from({ length: startDay }, (_, i) => i);
    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const cur = new Date(calYear, calMonth, dayNum);
      return {
        dayNum,
        date: cur,
        disabled: cur < minDate,
        isEdge: sameDay(cur, checkin) || sameDay(cur, checkout),
        inRange: cur > checkin && cur < checkout,
      };
    });
    return {
      monthLabel: first.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      blanks,
      days,
    };
  }, [calYear, calMonth, checkin, checkout]);

  function handleDayPick(picked: Date) {
    if (!pickingCheckout || picked <= checkin) {
      setCheckin(picked);
      setCheckout(
        new Date(picked.getFullYear(), picked.getMonth(), picked.getDate() + 2),
      );
      setPickingCheckout(true);
    } else {
      setCheckout(picked);
      setPickingCheckout(false);
      setOpenField(null);
    }
  }

  function handlePrevMonth() {
    if (calYear === 2026 && calMonth === 11) return;
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpenField(null);
    const params = new URLSearchParams();
    if (propertyId !== "all") params.set("property", propertyId);
    const toYmd = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (checkin) params.set("checkIn", toYmd(checkin));
    if (checkout) params.set("checkOut", toYmd(checkout));
    params.set("adults", String(adults));
    params.set("children", String(childrenCount));
    router.push(`/search?${params.toString()}`);
  }

  const guestsLabel =
    childrenCount > 0
      ? `${adults} ${adults === 1 ? "adult" : "adults"}, ${childrenCount} ${childrenCount === 1 ? "child" : "children"}`
      : `${adults} ${adults === 1 ? "adult" : "adults"}`;

  return (
    <section className="hero-cinema">
      <div className="hero-bg-clip">
        <Image
          id="heroBgPhoto"
          className={cn("hero-bg-photo", isFading && "is-fading")}
          src={current.image}
          alt={current.label}
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-scrim" aria-hidden="true" />
      </div>

      <div className="pub-container hero-inner">
        <div className="hero-headline-block">
          <h1 className="hero-h1">
            <span className="hero-h1-sans">Curated stays,</span>
            <span className="hero-h1-serif">booked direct.</span>
          </h1>
          <p className="hero-sub">
            Boutique residences in Cebu &amp; Mactan. Keyless arrival.
          </p>
        </div>

        {/* 4 clickable tracked suite thumbnails + anchored live location caption */}
        <div className="hero-thumbs-block">
          <div
            id="heroLocationCaption"
            className={cn("hero-thumb-caption", isFading && "is-fading")}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#d2a09f"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span id="heroLocText">{current.label}</span>
          </div>

          <div
            id="heroThumbs"
            className="hero-thumbs"
            aria-label="Featured suites"
          >
            {HERO_SUITES.map((suite, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={suite.id}
                  type="button"
                  className={cn("hero-thumb-btn", active && "is-active")}
                  aria-label={suite.label}
                  onClick={() => goToSlide(idx)}
                  onMouseEnter={() => setThumbsHovered(true)}
                  onMouseLeave={() => setThumbsHovered(false)}
                >
                  <Image
                    src={suite.image}
                    alt={suite.label}
                    fill
                    sizes="80px"
                  />
                  <span className="hero-thumb-progress">
                    <span
                      key={active ? `run-${activeSlide}` : `idle-${suite.id}`}
                      className={cn(
                        "hero-thumb-progress-fill",
                        active && "is-running",
                      )}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Compact 1-Row Smoked-Glass Search Pill */}
        <button
          id="mobileSearchPill"
          type="button"
          className="mobile-search-pill"
          aria-label="Search stays"
          onClick={() => setMobileSheetOpen(true)}
        >
          <span className="msp-text">
            <span className="msp-title">
              {selectedProperty
                ? selectedProperty.name
                : "Search stays in Cebu & Mactan"}
            </span>
            <span className="msp-sub">
              Any dates · {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
            </span>
          </span>
          <span className="msp-icon" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
        </button>

        {/* Desktop Smoked-Glass Drop-Up Booking Dock */}
        <form
          ref={dockRef}
          id="heroBookingDock"
          className="hero-dock-card"
          onSubmit={handleSearchSubmit}
        >
          <div className="dock-grid">
            {/* Custom Where / Host Dropdown */}
            <div
              id="dockFieldWhere"
              className={cn("dock-field", openField === "where" && "is-open")}
            >
              <span className="dock-label">Where or host</span>
              <button
                id="dockWhereTrigger"
                type="button"
                className="dock-trigger"
                aria-expanded={openField === "where"}
                onClick={() =>
                  setOpenField((f) => (f === "where" ? null : "where"))
                }
              >
                <span id="dockWhereVal">
                  {selectedProperty
                    ? selectedProperty.name
                    : "Cebu City, Lapu-Lapu, or host"}
                </span>
                <svg
                  className="dock-trigger-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <div
                className="dock-popover"
                aria-label="Select destination or host"
              >
                <button
                  type="button"
                  className={cn(
                    "pop-opt-btn",
                    propertyId === "all" && "is-selected",
                  )}
                  onClick={() => {
                    setPropertyId("all");
                    setOpenField(null);
                  }}
                >
                  <span className="pop-opt-title">All Cebu &amp; Mactan</span>
                  <span className="pop-opt-sub">
                    Browse all verified direct hosts
                  </span>
                </button>
                {data.properties.map((prop) => (
                  <button
                    key={prop.id}
                    type="button"
                    className={cn(
                      "pop-opt-btn",
                      propertyId === prop.id && "is-selected",
                    )}
                    onClick={() => {
                      setPropertyId(prop.id);
                      setOpenField(null);
                    }}
                  >
                    <span className="pop-opt-title">{prop.name}</span>
                    <span className="pop-opt-sub">{prop.city}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Check-in Calendar Trigger */}
            <div
              id="dockFieldCheckin"
              className={cn("dock-field", openField === "checkin" && "is-open")}
            >
              <span className="dock-label">Check-in</span>
              <button
                id="dockCheckinTrigger"
                type="button"
                className="dock-trigger"
                aria-expanded={openField === "checkin"}
                onClick={() =>
                  setOpenField((f) => (f === "checkin" ? null : "checkin"))
                }
              >
                <span id="dockCheckinVal">{fmtShortDate(checkin)}</span>
                <svg
                  className="dock-trigger-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M16 2v4" />
                  <path d="M8 2v4" />
                  <path d="M3 10h18" />
                </svg>
              </button>
              <div
                id="dockCalendarPopover"
                className="dock-popover cal-popover"
                aria-label="Select stay dates"
              >
                <div className="cal-head">
                  <button
                    id="calPrevBtn"
                    type="button"
                    className="cal-nav-btn"
                    aria-label="Previous month"
                    onClick={handlePrevMonth}
                  >
                    ‹
                  </button>
                  <span id="calMonthLabel" className="cal-month-title">
                    {calendarCells.monthLabel}
                  </span>
                  <button
                    id="calNextBtn"
                    type="button"
                    className="cal-nav-btn"
                    aria-label="Next month"
                    onClick={handleNextMonth}
                  >
                    ›
                  </button>
                </div>
                <div className="cal-weekdays">
                  <span>Su</span>
                  <span>Mo</span>
                  <span>Tu</span>
                  <span>We</span>
                  <span>Th</span>
                  <span>Fr</span>
                  <span>Sa</span>
                </div>
                <div id="calDaysGrid" className="cal-days">
                  {calendarCells.blanks.map((b) => (
                    <span key={`blank-${b}`} />
                  ))}
                  {calendarCells.days.map((d) => (
                    <button
                      key={d.dayNum}
                      type="button"
                      disabled={d.disabled}
                      className={cn(
                        "cal-day-btn",
                        d.isEdge && "is-edge",
                        d.inRange && "is-in-range",
                      )}
                      onClick={() => handleDayPick(d.date)}
                    >
                      {d.dayNum}
                    </button>
                  ))}
                </div>
                <div className="cal-foot-hint">
                  <span id="calRangeSummary">
                    {nights} {nights === 1 ? "night" : "nights"} selected
                  </span>
                  <span>Direct rates</span>
                </div>
              </div>
            </div>

            {/* Custom Check-out Trigger (opens same calendar popover) */}
            <div id="dockFieldCheckout" className="dock-field">
              <span className="dock-label">Check-out</span>
              <button
                id="dockCheckoutTrigger"
                type="button"
                className="dock-trigger"
                aria-expanded={openField === "checkin"}
                onClick={() =>
                  setOpenField((f) => (f === "checkin" ? null : "checkin"))
                }
              >
                <span id="dockCheckoutVal">{fmtShortDate(checkout)}</span>
                <svg
                  className="dock-trigger-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M16 2v4" />
                  <path d="M8 2v4" />
                  <path d="M3 10h18" />
                </svg>
              </button>
            </div>

            {/* Custom Guests Stepper Dropdown */}
            <div
              id="dockFieldGuests"
              className={cn("dock-field", openField === "guests" && "is-open")}
            >
              <span className="dock-label">Guests</span>
              <button
                id="dockGuestsTrigger"
                type="button"
                className="dock-trigger"
                aria-expanded={openField === "guests"}
                onClick={() =>
                  setOpenField((f) => (f === "guests" ? null : "guests"))
                }
              >
                <span id="dockGuestsVal">{guestsLabel}</span>
                <svg
                  className="dock-trigger-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <div
                className="dock-popover align-right"
                aria-label="Select guests"
              >
                <div className="guest-row">
                  <div>
                    <div className="pop-opt-title">Adults</div>
                    <div className="pop-opt-sub">Ages 13+</div>
                  </div>
                  <div className="guest-stepper">
                    <button
                      id="adultsDec"
                      type="button"
                      className="step-btn"
                      aria-label="Decrease adults"
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    >
                      −
                    </button>
                    <span id="adultsCount" className="step-val">
                      {adults}
                    </span>
                    <button
                      id="adultsInc"
                      type="button"
                      className="step-btn"
                      aria-label="Increase adults"
                      onClick={() => setAdults((a) => Math.min(8, a + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="guest-row">
                  <div>
                    <div className="pop-opt-title">Children</div>
                    <div className="pop-opt-sub">Ages 2–12</div>
                  </div>
                  <div className="guest-stepper">
                    <button
                      id="childrenDec"
                      type="button"
                      className="step-btn"
                      aria-label="Decrease children"
                      onClick={() =>
                        setChildrenCount((c) => Math.max(0, c - 1))
                      }
                    >
                      −
                    </button>
                    <span id="childrenCount" className="step-val">
                      {childrenCount}
                    </span>
                    <button
                      id="childrenInc"
                      type="button"
                      className="step-btn"
                      aria-label="Increase children"
                      onClick={() =>
                        setChildrenCount((c) => Math.min(6, c + 1))
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="dock-submit-full">
            <span>Search stays</span>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </button>
        </form>

        <div className="hero-foot-links">
          <Link href="/explore">Browse independent hosts ↗</Link>
          <Link href="/become-a-host">
            Have a property? Host on MovieTelle ↗
          </Link>
        </div>
      </div>

      <MobileSearchSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
      />
    </section>
  );
}

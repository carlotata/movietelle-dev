"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cn } from "@/lib/cn";

const MOBILE_NAV_ITEMS = [
  {
    href: "/search",
    label: "Rooms",
    meta: "Suites & live rates",
    matches: ["/search", "/book"],
  },
  {
    href: "/properties",
    label: "Properties",
    meta: "Residences",
    matches: ["/properties", "/for-guests"],
  },
  {
    href: "/check-in",
    label: "Self Check-in",
    meta: "Pre-arrival & PIN",
    matches: ["/check-in", "/qr"],
  },
  {
    href: "/check-out",
    label: "Express Check-out",
    meta: "Departure",
    matches: ["/check-out"],
  },
  {
    href: "/become-a-host",
    label: "For Hosts",
    meta: "List your property",
    matches: ["/become-a-host", "/explore"],
  },
] as const;

function isItemActive(pathname: string | null, prefixes: readonly string[]) {
  if (!pathname) return false;
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function ArrowSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

const emptySubscribe = () => () => {};

export function MobileMenuCurtain({
  open,
  pathname,
  onClose,
}: {
  open: boolean;
  pathname: string | null;
  onClose: () => void;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!mounted) return null;

  return createPortal(
    <div
      id="mtFullMenu"
      className="mt-full-menu"
      aria-label="Site navigation"
      aria-hidden={!open}
    >
      <div className="mt-fm-body">
        <nav aria-label="Mobile navigation" className="mt-fm-list w-full">
          {MOBILE_NAV_ITEMS.map((item) => {
            const active = isItemActive(pathname, item.matches);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn("mt-fm-link", active && "is-current")}
              >
                <span className="mt-fm-left">
                  <span className="mt-fm-lead-arrow" aria-hidden="true">
                    <ArrowSvg size={16} />
                  </span>
                  <span>{item.label}</span>
                </span>
                <span className="mt-fm-right">
                  <span className="mt-fm-link-meta">{item.meta}</span>
                  <span className="mt-fm-arrow" aria-hidden="true">
                    <ArrowSvg size={13} />
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-fm-foot">
        <Link
          href="/search"
          onClick={onClose}
          className="btn-primary"
          style={{ width: "100%" }}
        >
          Book now
        </Link>
        <div className="mt-fm-contact">
          <a href="tel:+63324108821">+63 32 410 8821</a>
          <a href="mailto:desk@movietelle.com">desk@movietelle.com</a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

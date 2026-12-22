import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, LayoutDashboard } from "lucide-react";
import { PublicContainer } from "@/components/layout/public/public-container";
import { PublicPageHeading } from "@/components/layout/public/public-page-heading";

export const metadata: Metadata = {
  title: "Staff desk",
  description: "Access the MovieTelle operations dashboard and check-in desk.",
};

export default function StaffEntryPage() {
  return (
    <PublicContainer>
      <PublicPageHeading
        eyebrow="Operations"
        title="Staff desk & operations"
        description="Review guest IDs, release smart-lock PINs, and manage room availability from the staff workspace."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Link
          href="/dashboard"
          className="group rounded-[16px] border border-mt-line bg-mt-surface p-6 transition-colors hover:border-mt-burgundy/50"
        >
          <LayoutDashboard className="size-5 text-mt-burgundy" aria-hidden />
          <h2 className="mt-4 font-heading text-2xl font-medium text-mt-ink group-hover:text-mt-burgundy">
            Operations Dashboard
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
            View today&apos;s arrivals, departures, room readiness, and live
            reservation calendar.
          </p>
        </Link>

        <Link
          href="/admin/check-in"
          className="group rounded-[16px] border border-mt-line bg-mt-surface p-6 transition-colors hover:border-mt-burgundy/50"
        >
          <ClipboardCheck className="size-5 text-mt-burgundy" aria-hidden />
          <h2 className="mt-4 font-heading text-2xl font-medium text-mt-ink group-hover:text-mt-burgundy">
            Check-in &amp; ID Desk
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
            Verify submitted guest IDs and release smart-lock access codes for
            cleared rooms.
          </p>
        </Link>
      </div>
    </PublicContainer>
  );
}

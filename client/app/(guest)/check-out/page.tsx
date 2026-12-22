import type { Metadata } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { BookingLookupForm } from "@/components/guest/booking-lookup-form";
import { GuestPageHeading } from "@/components/layout/guest/guest-page-heading";
import { PublicContainer } from "@/components/layout/public/public-container";
import { PublicBackLink } from "@/components/layout/public/public-page-heading";

export const metadata: Metadata = {
  title: "Guest check-out",
};

export default function CheckOutStartPage() {
  return (
    <PublicContainer>
      <GuestPageHeading
        breadcrumbs={[
          { label: "Self check-in", href: "/check-in" },
          { label: "Self check-out" },
        ]}
        eyebrow="Self check-out"
        title="Check out in a couple of minutes."
        description="Find your booking, confirm your departure, and let the team know everything is in order."
        actions={<PublicBackLink href="/check-in" label="Back to check-in" />}
      />

      <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
        <div className="mt-sand-surface rounded-[16px] border border-mt-line p-6 sm:p-7">
          <div className="flex items-center gap-2 text-mt-burgundy">
            <LogOut className="size-4" aria-hidden />
            <h2 className="font-heading text-xl font-medium text-mt-ink">
              Find your booking
            </h2>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
            Use the same booking reference and email you used for check-in.
          </p>
          <div className="mt-6 rounded-[12px] border border-mt-line bg-mt-surface p-5">
            <BookingLookupForm redirectBase="/check-out" />
          </div>
        </div>

        <div className="rounded-[16px] border border-mt-line bg-mt-surface p-6 sm:p-7">
          <h2 className="font-heading text-xl font-medium text-mt-ink">
            Not checked in yet?
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
            Complete pre-arrival registration before using self check-out.
          </p>
          <Link
            href="/check-in"
            className="mt-5 inline-flex h-[42px] items-center justify-center rounded-[10px] border border-mt-line bg-mt-surface px-5 text-[13px] font-semibold text-mt-ink transition-colors hover:border-mt-ink"
          >
            Go to check-in
          </Link>
        </div>
      </div>
    </PublicContainer>
  );
}

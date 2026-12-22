import type { Metadata } from "next";
import { QrCode, ShieldCheck } from "lucide-react";
import { BookingLookupForm } from "@/components/guest/booking-lookup-form";
import { GuestPageHeading } from "@/components/layout/guest/guest-page-heading";
import { PublicContainer } from "@/components/layout/public/public-container";
import { PublicActionLink } from "@/components/layout/public/public-page-heading";

export const metadata: Metadata = {
  title: "Guest check-in",
};

export default function CheckInStartPage() {
  return (
    <PublicContainer>
      <GuestPageHeading
        eyebrow="Self check-in"
        title="Welcome. Let's get you settled in."
        description="Register before you arrive, or complete the same short form at the property. It takes about four minutes."
        actions={
          <PublicActionLink href="/check-out" label="Guest check-out" />
        }
      />

      <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
        <div className="mt-sand-surface rounded-[16px] border border-mt-line p-6 sm:p-7">
          <div className="flex items-center gap-2 text-mt-burgundy">
            <ShieldCheck className="size-4" aria-hidden />
            <h2 className="font-heading text-xl font-medium text-mt-ink">
              Find your booking
            </h2>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
            Enter the reference in your confirmation email and the email used
            for the reservation. We verify the match before showing any personal
            details.
          </p>
          <div className="mt-6 rounded-[12px] border border-mt-line bg-mt-surface p-5">
            <BookingLookupForm />
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-[16px] border border-mt-line bg-mt-surface p-6 sm:p-7">
            <div className="flex items-center gap-2 text-mt-burgundy">
              <QrCode className="size-4" aria-hidden />
              <h2 className="font-heading text-xl font-medium text-mt-ink">
                Arriving via QR code?
              </h2>
            </div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
              A property QR code opens a booking lookup first. It never unlocks
              a reservation by itself. After verification, you will use the same
              registration flow shown here.
            </p>
          </div>
        </div>
      </div>
    </PublicContainer>
  );
}

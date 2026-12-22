import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import { PublicContainer } from "@/components/layout/public/public-container";
import { PublicPageHeading } from "@/components/layout/public/public-page-heading";
import { defaultWorkspaceSettings } from "@/services/app-data/defaults";

export const metadata: Metadata = {
  title: "Become a host",
  description:
    "List your boutique stays on MovieTelle with a direct storefront and unified operations desk.",
};

const PILLARS = [
  {
    icon: CalendarCheck,
    title: "Live direct inventory",
    desc: "Manage nightly rates, room blocks, and instant bookings from one calendar.",
  },
  {
    icon: ShieldCheck,
    title: "Pre-arrival ID verification",
    desc: "Guests upload IDs before arrival so your desk can approve stays in one click.",
  },
  {
    icon: KeyRound,
    title: "Automated smart-lock release",
    desc: "Release door codes only after housekeeping marks the suite ready.",
  },
] as const;

export default function BecomeAHostPage() {
  const settings = defaultWorkspaceSettings();

  return (
    <PublicContainer>
      <PublicPageHeading
        eyebrow="For Hosts"
        title="List your stay. Host direct."
        description="Run a calm direct-booking storefront backed by MovieTelle's self check-in, ID desk, and smart-lock workflow."
        actions={
          <>
            <Link
              href="/explore"
              className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-[10px] border border-mt-line bg-mt-surface px-4 text-[13px] font-semibold text-mt-ink transition-colors hover:border-mt-ink"
            >
              Browse host portfolios
            </Link>
            <a
              href={`mailto:${settings.supportEmail}?subject=Host%20Onboarding%20Inquiry`}
              className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] bg-mt-burgundy px-5 text-[13px] font-semibold text-white transition-colors hover:bg-mt-burgundy-hover"
            >
              <span>Request onboarding</span>
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </>
        }
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-[16px] border border-mt-line bg-mt-surface p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-[10px] bg-mt-rose-soft text-mt-burgundy">
                <Icon className="size-5" aria-hidden />
              </div>
              <h2 className="mt-4 font-heading text-xl font-medium text-mt-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-mt-muted">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 mt-sand-surface flex flex-col items-start justify-between gap-4 rounded-[16px] border border-mt-line p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-heading text-2xl font-medium text-mt-ink">
            Already managing properties with us?
          </h2>
          <p className="mt-1 text-[13.5px] text-mt-muted">
            Open the staff workspace to manage reservations, rooms, and guest
            arrivals.
          </p>
        </div>
        <Link
          href="/staff"
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-[10px] border border-mt-ink/20 bg-mt-surface px-5 text-[13px] font-semibold text-mt-ink transition-colors hover:border-mt-ink"
        >
          Go to staff desk
        </Link>
      </div>
    </PublicContainer>
  );
}

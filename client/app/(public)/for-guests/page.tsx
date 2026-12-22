import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, KeyRound, ShieldCheck, Sparkles } from "lucide-react";
import { PublicContainer } from "@/components/layout/public/public-container";
import { PublicPageHeading } from "@/components/layout/public/public-page-heading";

export const metadata: Metadata = {
  title: "For Guests",
  description:
    "Direct booking, pre-arrival self check-in, and 24/7 keyless access across MovieTelle stays.",
};

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Transparent direct rates",
    desc: "Compare room types across properties with clear nightly pricing and optional 30% deposits.",
  },
  {
    icon: ShieldCheck,
    title: "4-minute self-registration",
    desc: "Complete your guest registration and ID verification from your phone before you arrive.",
  },
  {
    icon: KeyRound,
    title: "24/7 smart-lock entry",
    desc: "Receive your personal door PIN once your room is cleared — no front-desk queues or curfews.",
  },
] as const;

export default function ForGuestsPage() {
  return (
    <PublicContainer>
      <PublicPageHeading
        breadcrumbs={[
          { label: "Properties", href: "/properties" },
          { label: "For Guests" },
        ]}
        title="Find your stay. Book direct."
        description="Everything for your stay — from live room availability to keyless check-in — in one calm experience."
        actions={
          <>
            <Link
              href="/check-in"
              className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-[10px] border border-mt-line bg-mt-surface px-4 text-[13px] font-semibold text-mt-ink transition-colors hover:border-mt-ink"
            >
              Self check-in
            </Link>
            <Link
              href="/search"
              className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] bg-mt-burgundy px-5 text-[13px] font-semibold text-white transition-colors hover:bg-mt-burgundy-hover"
            >
              <span>Check availability</span>
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </>
        }
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {HIGHLIGHTS.map((item) => {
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
    </PublicContainer>
  );
}

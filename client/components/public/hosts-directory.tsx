"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Building2, MapPin } from "lucide-react";
import { PublicContainer } from "@/components/layout/public/public-container";
import { PublicPageHeading } from "@/components/layout/public/public-page-heading";
import { useAppData } from "@/components/providers/app-data-provider";
import { CustomSelect } from "@/components/ui/custom-select";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/skeleton";

export function HostsDirectoryView() {
  const { data, ready } = useAppData();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");

  const cityOptions = useMemo(() => {
    const unique = Array.from(
      new Set(data.properties.map((p) => p.city)),
    ).toSorted((a, b) => a.localeCompare(b));
    return [
      { value: "all", label: "All locations" },
      ...unique.map((c) => ({ value: c, label: c })),
    ];
  }, [data.properties]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.properties.filter((p) => {
      if (city !== "all" && p.city !== city) return false;
      if (!term) return true;
      return [p.name, p.city, p.province, p.description].some((v) =>
        v.toLowerCase().includes(term),
      );
    });
  }, [city, data.properties, query]);

  if (!ready) {
    return <PageSkeleton />;
  }

  return (
    <PublicContainer>
      <PublicPageHeading
        breadcrumbs={[
          { label: "For Hosts", href: "/become-a-host" },
          { label: "Host portfolios" },
        ]}
        title="Independent hosts on MovieTelle"
        description="Browse verified property portfolios and book direct with transparent nightly rates."
      />

      <div className="mt-8 grid gap-3 rounded-[16px] border border-mt-line bg-mt-surface p-4 sm:grid-cols-[1fr_220px]">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter hosts by name or city…"
          className="h-[42px] w-full rounded-[10px] border border-mt-line bg-mt-bg px-3.5 text-[13.5px] text-mt-ink placeholder:text-mt-muted focus:border-mt-burgundy focus:outline-none"
        />
        <CustomSelect
          value={city}
          onChange={setCity}
          options={cityOptions}
          ariaLabel="Filter by city"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Building2 className="size-4" aria-hidden />}
            title="No hosts match your filter"
            description="Try clearing your search or browse all available rooms."
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => {
            const roomCount = data.roomTypes.filter(
              (r) => r.propertyId === property.id,
            ).length;
            return (
              <Link
                key={property.id}
                href={`/properties/${property.slug}`}
                className="group flex flex-col justify-between rounded-[16px] border border-mt-line bg-mt-surface p-6 transition-colors hover:border-mt-burgundy/50"
              >
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-mt-rose-ink">
                    <MapPin className="size-3.5" aria-hidden />
                    <span>
                      {property.city}, {property.province}
                    </span>
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-medium text-mt-ink group-hover:text-mt-burgundy">
                    {property.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-mt-muted">
                    {property.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-mt-line pt-4 text-[12.5px] font-semibold text-mt-ink">
                  <span>
                    {roomCount} {roomCount === 1 ? "room type" : "room types"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-mt-burgundy">
                    View portfolio
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </PublicContainer>
  );
}

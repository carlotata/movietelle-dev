"use client";

import { PublicContainer } from "@/components/layout/public/public-container";
import {
  PublicActionLink,
  PublicPageHeading,
} from "@/components/layout/public/public-page-heading";
import { PublicHeaderSearch } from "@/components/layout/public/public-header-search";
import { useAppData } from "@/components/providers/app-data-provider";
import { PropertyCard } from "@/components/public/property-card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { PageSkeleton } from "@/components/ui/skeleton";
import { usePublicHref } from "@/hooks/use-public-href";
import { Building2, MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";

export function PropertyListingView() {
  const { data, ready } = useAppData();
  const publicHref = usePublicHref();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [sort, setSort] = useState("recommended");

  const cities = useMemo(
    () =>
      Array.from(
        new Set(data.properties.map((property) => property.city)),
      ).toSorted((a, b) => a.localeCompare(b)),
    [data.properties],
  );

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = data.properties.filter((property) => {
      if (city !== "all" && property.city !== city) {
        return false;
      }
      if (!term) {
        return true;
      }
      return [
        property.name,
        property.city,
        property.province,
        property.address,
        property.description,
        ...property.amenities,
      ].some((value) => value.toLowerCase().includes(term));
    });
    const withRates = filtered.map((property) => {
      const types = data.roomTypes.filter(
        (type) => type.propertyId === property.id,
      );
      return {
        property,
        startingRate: types.length
          ? Math.min(...types.map((type) => type.baseRate))
          : 0,
        roomTypeCount: types.length,
      };
    });
    if (sort === "price-low") {
      return withRates.toSorted(
        (first, second) => first.startingRate - second.startingRate,
      );
    }
    if (sort === "price-high") {
      return withRates.toSorted(
        (first, second) => second.startingRate - first.startingRate,
      );
    }
    if (sort === "name") {
      return withRates.toSorted((first, second) =>
        first.property.name.localeCompare(second.property.name),
      );
    }
    return withRates;
  }, [city, data.properties, data.roomTypes, query, sort]);

  if (!ready) {
    return <PageSkeleton />;
  }

  const hasActiveFilters = query.trim().length > 0 || city !== "all";

  return (
    <PublicContainer>
      <PublicPageHeading
        eyebrow="Properties"
        title="Find your kind of stay"
        description="Compare locations, room types, and nightly rates before choosing your dates."
        actions={
          <>
            <PublicHeaderSearch
              mode="availability"
              placeholder="Search stays…"
            />
            <PublicActionLink
              href={publicHref("/search")}
              label="Check room availability"
            />
          </>
        }
      />

      <div className="mt-6 flex flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-subtle sm:flex-row sm:items-center">
        <SearchInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by property, city, or amenity…"
          aria-label="Search properties"
          className="w-full sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <CustomSelect
            value={city}
            onChange={setCity}
            ariaLabel="Filter by city"
            className="w-44"
            options={[
              { value: "all", label: "All locations" },
              ...cities.map((item) => ({ value: item, label: item })),
            ]}
          />
          <CustomSelect
            value={sort}
            onChange={setSort}
            ariaLabel="Sort properties"
            className="w-44"
            options={[
              { value: "recommended", label: "Recommended" },
              { value: "price-low", label: "Price: low to high" },
              { value: "price-high", label: "Price: high to low" },
              { value: "name", label: "Name A–Z" },
            ]}
          />
        </div>
      </div>

      {rows.length ? (
        <>
          <p className="mt-5 flex items-center gap-1.5 text-xs text-muted">
            <Building2 className="size-3.5" aria-hidden />
            {rows.length} {rows.length === 1 ? "property" : "properties"}
          </p>
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rows.map(({ property, startingRate, roomTypeCount }) => (
              <PropertyCard
                key={property.id}
                property={property}
                startingRate={startingRate}
                roomTypeCount={roomTypeCount}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-card border border-line bg-surface">
          <EmptyState
            icon={<Search className="size-4" aria-hidden />}
            title={
              hasActiveFilters
                ? "No properties match your search"
                : "No properties listed yet"
            }
            description={
              hasActiveFilters
                ? "Try another city, amenity, or clear your filters."
                : "Properties will appear here once published in this workspace."
            }
            action={
              hasActiveFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setCity("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      )}

      <p className="mt-8 flex items-center gap-1.5 text-[11px] text-muted">
        <MapPin className="size-3.5" aria-hidden />
        Availability and rates reflect live workspace data for each property.
      </p>
    </PublicContainer>
  );
}

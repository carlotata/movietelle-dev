import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = "editorial",
  className,
}: {
  items: BreadcrumbItem[];
  tone?: "editorial" | "workspace";
  className?: string;
}) {
  if (items.length === 0) return null;

  const isEditorial = tone === "editorial";

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "mb-4 flex flex-wrap items-center gap-1.5 text-[12px] leading-none",
        isEditorial ? "text-mt-muted" : "text-muted",
        className,
      )}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              className="inline-flex items-center gap-1.5"
            >
              {idx > 0 ? (
                <ChevronRight
                  className="size-3 shrink-0 opacity-55"
                  aria-hidden
                />
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={cn(
                    "font-medium transition-colors",
                    isEditorial ? "hover:text-mt-burgundy" : "hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "font-semibold",
                    isEditorial ? "text-mt-ink" : "text-ink",
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

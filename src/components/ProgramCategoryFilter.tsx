"use client";

import type { ReactNode } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const filterChipBase =
  "rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

export function ProgramCategoryFilter({
  categories,
  children,
}: {
  categories: {
    _id: string;
    slug: string;
    title: string;
    hasPrograms: boolean;
  }[];
  children: ReactNode[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const activeCategorySlug = searchParams.get("category") ?? null;

  const setCategoryFilter = (categorySlug: string | null) => {
    const params = new URLSearchParams();
    if (categorySlug) params.set("category", categorySlug);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const filtered = categories.filter(
    (c) => !activeCategorySlug || c.slug === activeCategorySlug,
  );
  return (
    <>
      {categories.length > 0 ? (
        <div
          className="mb-12 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Program categories"
        >
          <button
            type="button"
            onClick={() => setCategoryFilter(null)}
            className={cn(
              filterChipBase,
              !activeCategorySlug
                ? "border-transparent btn-brand-gradient shadow-sm"
                : "border-transparent bg-muted/70 text-muted-foreground hover:bg-muted",
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setCategoryFilter(cat.slug)}
              className={cn(
                filterChipBase,
                activeCategorySlug === cat.slug
                  ? "border-transparent btn-brand-gradient shadow-sm"
                  : "border-transparent bg-muted/70 text-muted-foreground hover:bg-muted",
              )}
            >
              {cat.title}
            </button>
          ))}
        </div>
      ) : null}

      <div className="space-y-24 md:space-y-28">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            {activeCategorySlug
              ? "No programs found in this category."
              : "No programs available."}
          </p>
        ) : (
          filtered.map((category, index) =>
            category.hasPrograms ? (
              <section
                key={category._id}
                className={
                  index > 0
                    ? "border-t border-border/60 pt-20 md:pt-24"
                    : undefined
                }
              >
                {children[categories.findIndex((c) => c._id === category._id)]}
              </section>
            ) : null,
          )
        )}
      </div>
    </>
  );
}

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { ProgramCardImage } from "@/components/ui/ProgramCardImage";

type FeaturedProgram = {
  _id: string;
  slug?: string;
  title?: string;
  category?: { slug?: string; title?: string };
  shortDescription?: string;
  mainImage?: unknown;
};

export function HomeProgramCarousel({
  programs,
  categories,
}: {
  programs: FeaturedProgram[];
  categories: { slug: string; title: string }[];
}) {
  const [filter, setFilter] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const filtered = filter ? programs.filter((p) => p.category?.slug === filter) : programs;

  return (
    <>
      {categories.length > 1 ? (
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setFilter(null)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              !filter
                ? "border-primary/80 bg-primary text-primary-foreground shadow-sm"
                : "border-transparent bg-muted/70 text-muted-foreground hover:border-primary/75 hover:bg-primary hover:text-primary-foreground"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setFilter(cat.slug)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                filter === cat.slug
                  ? "border-primary/80 bg-primary text-primary-foreground shadow-sm"
                  : "border-transparent bg-muted/70 text-muted-foreground hover:border-primary/75 hover:bg-primary hover:text-primary-foreground"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative">
        <div
          ref={scrollRef}
          className="hide-scrollbar -mx-2 flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pb-4 scrollbar-thin md:mx-0 md:gap-6 md:px-0"
        >
          {filtered.map((prog) => {
            const catSlug = prog.category?.slug ?? "programs";
            return (
              <Link
                key={prog._id}
                href={`/programs/${catSlug}/${prog.slug ?? ""}`}
                className="w-[min(86vw,300px)] shrink-0 snap-start sm:w-[min(72vw,320px)] md:w-[340px]"
              >
                <Card className="group relative h-full min-h-[200px] overflow-hidden border-border/50 shadow-md transition-shadow duration-300 hover:shadow-lg">
                  <ProgramCardImage program={prog} className="aspect-[16/10] w-full" size="compact" />
                  <CardContent className="relative z-[1] flex h-full flex-col space-y-4 p-8">
                    <h3 className="text-xl font-semibold leading-snug text-foreground md:text-2xl">{prog.title}</h3>
                    <p className="line-clamp-3 flex-1 text-base leading-relaxed text-muted-foreground">
                      {prog.shortDescription}
                    </p>
                    <span className="inline-flex items-center pt-1 text-sm font-semibold text-primary transition-colors group-hover:text-secondary md:text-base">
                      Learn more
                      <span aria-hidden className="ml-1">
                        →
                      </span>
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        {filtered.length > 0 ? (
          <>
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollBy({ left: -320, behavior: "smooth" })}
              className="absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-x-2 -translate-y-1/2 items-center justify-center rounded-full border border-border/50 bg-background/90 text-muted-foreground shadow-md transition-colors hover:bg-background hover:text-foreground"
              aria-label="Scroll left"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollBy({ left: 320, behavior: "smooth" })}
              className="absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 translate-x-2 items-center justify-center rounded-full border border-border/50 bg-background/90 text-muted-foreground shadow-md transition-colors hover:bg-background hover:text-foreground"
              aria-label="Scroll right"
            >
              ›
            </button>
          </>
        ) : null}
      </div>
    </>
  );
}

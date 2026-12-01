import Link from "next/link";
import { ProgramCategoryFilter } from "@/components/ProgramCategoryFilter";
import { PortableText } from "@portabletext/react";
import { Card, CardContent } from "@/components/ui/card";
import { PageTitle } from "@/components/layout/PageTitle";
import { ProgramCardImage } from "@/components/ui/ProgramCardImage";
import type {
  ProgramsPage as ProgramsPageDoc,
  ProgramForListing,
  ProgramCategory,
} from "@/lib/sanityQueries";
import { cn } from "@/lib/utils";

const badgeBase = "rounded-full px-3 py-1 text-xs font-medium";

export interface ProgramsPageProps {
  programsPage: ProgramsPageDoc | null;
  programCategories: ProgramCategory[];
  programsForListing: ProgramForListing[];
}

export function ProgramsPage({
  programsPage: programsPageData,
  programCategories: categories,
  programsForListing: programs,
}: ProgramsPageProps) {
  const pageTitle = programsPageData?.title ?? "Our Programs";
  const pageSubtitle =
    programsPageData?.subtitle ??
    "Weekend programs in Qur'an, Arabic, and Islamic studies—structured for youth at every stage.";
  const introContent = programsPageData?.introContent;

  const programsByCategoryId = programs.reduce<
    Record<string, ProgramForListing[]>
  >((acc, prog) => {
    const id = prog.category?._id ?? "_none";
    if (!acc[id]) acc[id] = [];
    acc[id].push(prog);
    return acc;
  }, {});
  return (
    <main className="section-y relative overflow-hidden bg-background">
      <div className="container relative z-10">
        <div className="mb-16 md:mb-20">
          <PageTitle title={pageTitle} subtitle={pageSubtitle} />
          {introContent && introContent.length > 0 ? (
            <div className="prose prose-lg prose-editorial mx-auto mt-8 max-w-3xl text-center prose-p:text-muted-foreground md:text-left">
              <PortableText value={introContent} />
            </div>
          ) : null}
        </div>

        <ProgramCategoryFilter
          categories={categories.map((c) => ({
            _id: c._id,
            title: c.title,
            slug: c.slug,
            hasPrograms: !!programsByCategoryId[c._id]?.length,
          }))}
        >
          {categories.map((cat) => {
            const categoryPrograms = programsByCategoryId[cat._id] ?? [];
            if (categoryPrograms.length === 0) return null;
            return (
              <div key={cat._id}>
                <div className="mb-10 md:mb-12">
                  <div className="flex items-end gap-4">
                    <h2 className="heading-section text-left">{cat.title}</h2>
                    <span
                      className="mb-2 hidden h-px flex-1 bg-gradient-to-r from-border to-transparent sm:block"
                      aria-hidden
                    />
                  </div>
                  {cat.description ? (
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:mt-5 md:text-lg">
                      {cat.description}
                    </p>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-6 lg:gap-8">
                  {categoryPrograms.map((prog) => {
                    const categorySlug = prog.category?.slug ?? cat.slug;
                    return (
                      <Link
                        key={prog._id}
                        href={`/programs/${categorySlug}/${prog.slug}`}
                        className="min-w-0"
                      >
                        <Card className="group relative flex h-full flex-col overflow-hidden border-border/50 shadow-md transition-shadow hover:shadow-lg">
                          <ProgramCardImage
                            program={prog}
                            className="aspect-[16/10] w-full"
                            size="listing"
                          />
                          <CardContent className="relative z-[1] flex flex-1 flex-col space-y-3 p-5 md:space-y-4 md:p-6">
                            <h3 className="text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl">
                              {prog.title}
                            </h3>
                            {prog.format || prog.ages ? (
                              <div className="flex flex-wrap gap-2">
                                {prog.format ? (
                                  <span
                                    className={cn(
                                      badgeBase,
                                      "bg-primary/10 text-primary",
                                    )}
                                  >
                                    {prog.format}
                                  </span>
                                ) : null}
                                {prog.ages ? (
                                  <span
                                    className={cn(
                                      badgeBase,
                                      "bg-accent/10 text-accent",
                                    )}
                                  >
                                    {prog.ages}
                                  </span>
                                ) : null}
                              </div>
                            ) : null}
                            {prog.shortDescription ? (
                              <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground md:text-base">
                                {prog.shortDescription}
                              </p>
                            ) : null}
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
              </div>
            );
          })}
        </ProgramCategoryFilter>

        <div className="mt-16 border-t border-border/50 pt-10 text-center md:mt-20 md:pt-12">
          <p className="text-base text-muted-foreground md:text-lg">
            Questions about enrollment or class locations?{" "}
            <Link
              href="/contact"
              className="font-semibold text-primary hover:underline"
            >
              Contact us
            </Link>{" "}
            or learn more{" "}
            <Link
              href="/about"
              className="font-semibold text-primary hover:underline"
            >
              about Tarbiyah Academy
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}

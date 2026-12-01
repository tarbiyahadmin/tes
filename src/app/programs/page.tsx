import { Suspense } from "react";
import { ProgramsPage } from "@/views/Programs";
import {
  getProgramsPage,
  getProgramCategories,
  getProgramsForListing,
} from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const programsPage = await getProgramsPage();
  return buildMetadata({
    seo: programsPage?.seo,
    fallbackTitle: `Programs${SEO_TITLE_SUFFIX}`,
    path: "/programs",
  });
}

export default async function Page() {
  const [programsPage, programCategories, programsForListing] = await Promise.all([
    getProgramsPage(),
    getProgramCategories(),
    getProgramsForListing(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="container py-16 text-sm text-muted-foreground" role="status" aria-live="polite">
          Loading programs…
        </div>
      }
    >
      <ProgramsPage
        programsPage={programsPage}
        programCategories={programCategories}
        programsForListing={programsForListing}
      />
    </Suspense>
  );
}

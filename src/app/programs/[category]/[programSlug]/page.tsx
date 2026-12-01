import { ProgramDetailPage } from "@/views/ProgramDetail";
import {
  getProgramBySlug,
  getSiteSettings,
  getAllProgramPaths,
} from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX, absoluteUrl } from "@/lib/brand";
import {
  programCardFallbackIndex,
  resolveProgramCardImage,
} from "@/lib/programCardImage";
import { JsonLdScript } from "@/components/JsonLdScript";
import { courseJsonLd } from "@/lib/jsonLd";
import { resolveBusinessNap } from "@/lib/nap";
import { notFound } from "next/navigation";

export const revalidate = 300;

type PageProps = {
  params: Promise<{ category: string; programSlug: string }>;
};

export async function generateStaticParams() {
  const paths = await getAllProgramPaths();
  return paths.map(({ category, programSlug }) => ({ category, programSlug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { programSlug } = await params;
  const program = await getProgramBySlug(programSlug);
  if (!program) {
    return buildMetadata({
      fallbackTitle: `Program not found${SEO_TITLE_SUFFIX}`,
      noIndex: true,
    });
  }
  const imageUrl =
    program.mainImage?.asset
      ? resolveProgramCardImage(program, programCardFallbackIndex(program), 1200, 675)
      : null;
  const category = program.category?.slug ?? (await params).category;
  return buildMetadata({
    seo: program.seo,
    fallbackTitle: `${program.title}${SEO_TITLE_SUFFIX}`,
    fallbackDescription: program.overview?.trim() || undefined,
    path: `/programs/${category}/${program.slug}`,
    imageUrl,
  });
}

export default async function Page({ params }: PageProps) {
  const { category, programSlug } = await params;
  const [program, siteSettings] = await Promise.all([
    getProgramBySlug(programSlug),
    getSiteSettings(),
  ]);

  if (!program) {
    notFound();
  }

  const canonicalPath = `/programs/${program.category?.slug ?? category}/${program.slug ?? programSlug}`;
  const imageUrl = program.mainImage?.asset
    ? resolveProgramCardImage(program, programCardFallbackIndex(program), 1200, 675)
    : null;
  const academyNap = resolveBusinessNap(siteSettings);

  return (
    <>
      <JsonLdScript
        data={courseJsonLd({
          name: program.title,
          description: program.seo?.metaDescription ?? program.overview ?? undefined,
          url: absoluteUrl(canonicalPath),
          imageUrl: imageUrl ?? undefined,
          providerName: academyNap.name,
        })}
      />
      <ProgramDetailPage
        program={program}
        siteSettings={siteSettings}
        category={category}
        programSlug={programSlug}
      />
    </>
  );
}

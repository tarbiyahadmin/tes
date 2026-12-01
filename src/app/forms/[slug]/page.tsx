import { FormPageView } from "@/views/FormPage";
import { getFormPageBySlug, getAllFormSlugs } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllFormSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const page = await getFormPageBySlug(slug);
  if (!page) {
    return buildMetadata({
      fallbackTitle: `Form not found${SEO_TITLE_SUFFIX}`,
      noIndex: true,
    });
  }
  return buildMetadata({
    seo: page.seo,
    fallbackTitle: `${page.title}${SEO_TITLE_SUFFIX}`,
    path: `/forms/${slug}`,
    noIndex: true,
  });
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const page = await getFormPageBySlug(slug);
  return <FormPageView page={page} slug={slug} />;
}

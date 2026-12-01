import { BlogPostPage } from "@/views/BlogPost";
import { getBlogPostBySlug, getAllBlogSlugs } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX, absoluteUrl } from "@/lib/brand";
import { urlForSized } from "@/lib/sanity";
import { JsonLdScript } from "@/components/JsonLdScript";
import { articleJsonLd } from "@/lib/jsonLd";
import { notFound } from "next/navigation";

export const revalidate = 300;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return buildMetadata({
      fallbackTitle: `Post not found${SEO_TITLE_SUFFIX}`,
      noIndex: true,
    });
  }
  const imageUrl = post.mainImage?.asset?.url
    ? urlForSized(post.mainImage, 1200, 600, 72, "max")
    : null;
  return buildMetadata({
    seo: post.seo,
    fallbackTitle: `${post.title}${SEO_TITLE_SUFFIX}`,
    path: `/blog/${post.slug}`,
    imageUrl,
  });
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const imageUrl = post.mainImage?.asset?.url
    ? urlForSized(post.mainImage, 1200, 600, 72, "max")
    : null;
  const pageUrl = absoluteUrl(`/blog/${post.slug}`);

  return (
    <>
      <JsonLdScript
        data={articleJsonLd({
          title: post.title,
          description: post.seo?.metaDescription ?? undefined,
          url: pageUrl,
          imageUrl: imageUrl ?? undefined,
          datePublished: post.publishedAt,
          author: post.author,
        })}
      />
      <BlogPostPage post={post} slug={slug} />
    </>
  );
}

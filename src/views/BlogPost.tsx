import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PortableText } from "@portabletext/react";
import { urlForSized } from "@/lib/sanity";
import { formatDisplayDate } from "@/lib/formatDate";
import { PageTitle } from "@/components/layout/PageTitle";
import { DecorativeArabic } from "@/components/layout/DecorativeArabic";
import { EditorialImage } from "@/components/ui/EditorialImage";
import type { BlogPostFull } from "@/lib/sanityQueries";

export interface BlogPostPageProps {
  post: BlogPostFull | null;
  slug: string;
}

export function BlogPostPage({ post, slug }: BlogPostPageProps) {
  if (!post) {
    return (
      <div className="container py-20">
        <PageTitle title="Post not found" subtitle="This blog post will be available soon through our CMS." />
        <div className="mt-10 flex justify-center">
          <Link href="/blog">
            <Button>Back to Blog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = post.mainImage?.asset?.url
    ? urlForSized(post.mainImage, 1200, 600, 72, "max")
    : null;
  const dateStr = post.publishedAt
    ? formatDisplayDate(post.publishedAt)
    : "";

  return (
    <main className="section-soft-radial relative py-16 md:py-28 lg:py-32">
      <DecorativeArabic variant="full" opacity={0.034} />
      <div className="container relative z-10">
        <Link href="/blog" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary">
          <span aria-hidden>←</span> Back to Blog
        </Link>

        <article>
          <PageTitle
            eyebrow={
              post.category ? (
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{post.category}</span>
              ) : undefined
            }
            title={post.title}
          />
          <div className="mb-10 mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground md:mt-4">
            {post.author ? <span>{post.author}</span> : null}
            {dateStr ? <time dateTime={post.publishedAt}>{dateStr}</time> : null}
          </div>

          {imageUrl ? (
            <EditorialImage variant="inline" src={imageUrl} alt={post.title} loading="lazy" wrapperClassName="mb-10" />
          ) : null}

          {post.body && post.body.length > 0 ? (
            <div className="prose prose-lg max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-headings:font-semibold">
              <PortableText value={post.body} />
            </div>
          ) : (
            <p className="text-muted-foreground">Content coming soon.</p>
          )}
        </article>
      </div>
    </main>
  );
}

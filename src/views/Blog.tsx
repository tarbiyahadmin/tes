import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { Card, CardContent } from "@/components/ui/card";
import { urlForSized, sanitySrcSet } from "@/lib/sanity";
import { formatDisplayDate } from "@/lib/formatDate";
import { PageTitle } from "@/components/layout/PageTitle";
import { DecorativeArabic } from "@/components/layout/DecorativeArabic";
import { SITE_NAME } from "@/lib/brand";
import { ImageSoftFade } from "@/components/ui/ImageSoftFade";
import type { BlogPage as BlogPageDoc, BlogPostListItem } from "@/lib/sanityQueries";

export interface BlogPageProps {
  blogPageData: BlogPageDoc | null;
  posts: BlogPostListItem[];
}

export function BlogPage({ blogPageData, posts }: BlogPageProps) {
  const pageTitle = blogPageData?.title ?? "Blog";
  const pageSubtitle = blogPageData?.subtitle ?? `Insights, reflections, and updates from ${SITE_NAME}.`;
  const introContent = blogPageData?.introContent;

  return (
    <main className="section-soft-radial section-y relative overflow-hidden">
      <DecorativeArabic variant="full" opacity={0.034} />
      <div className="container relative z-10">
        <div className="mb-12 md:mb-16">
          <PageTitle title={pageTitle} subtitle={pageSubtitle} />
          {introContent && introContent.length > 0 && (
            <div className="prose prose-lg mx-auto mt-8 max-w-3xl text-center prose-p:text-muted-foreground">
              <PortableText value={introContent} />
            </div>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const imageUrl = post.mainImage?.asset?.url
              ? urlForSized(post.mainImage, 600, 400)
              : undefined;
            const imageSrcSet = post.mainImage?.asset?.url
              ? sanitySrcSet(post.mainImage, [320, 480, 600, 800], (w) => Math.round((w * 2) / 3))
              : undefined;
            const dateStr = post.publishedAt
              ? formatDisplayDate(post.publishedAt)
              : "";
            return (
              <div key={post._id}>
                <Link href={`/blog/${post.slug}`}>
                  <Card className="group h-full overflow-hidden border-border/50 transition-shadow duration-300 hover:shadow-lg">
                    <div className="aspect-[3/2]">
                      {imageUrl ? (
                        <ImageSoftFade className="h-full rounded-none">
                          <img
                            src={imageUrl}
                            srcSet={imageSrcSet}
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            alt={post.title}
                            loading="lazy"
                            decoding="async"
                            width={600}
                            height={400}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        </ImageSoftFade>
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground text-sm">No image</div>
                      )}
                    </div>
                    <CardContent className="p-5 space-y-3">
                      <div className="text-xs text-muted-foreground">{dateStr}</div>
                      <h3 className="text-lg font-semibold text-foreground leading-snug">{post.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

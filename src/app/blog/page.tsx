import { BlogPage } from "@/views/Blog";
import { getBlogPage, getBlogPosts } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const blogPageData = await getBlogPage();
  return buildMetadata({
    seo: blogPageData?.seo,
    fallbackTitle: `Blog${SEO_TITLE_SUFFIX}`,
    path: "/blog",
  });
}

export default async function Page() {
  const [blogPageData, posts] = await Promise.all([getBlogPage(), getBlogPosts()]);
  return <BlogPage blogPageData={blogPageData} posts={posts} />;
}

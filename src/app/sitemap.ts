import type { MetadataRoute } from "next";
import { sanityClient } from "@/lib/sanity";
import { SITE_URL } from "@/lib/brand";
import { careerRolePath } from "@/lib/routes";

export const revalidate = 300;

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
  { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.9 },
  { url: `${SITE_URL}/programs`, changeFrequency: "weekly", priority: 0.9 },
  { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.9 },
  { url: `${SITE_URL}/financial-aid`, changeFrequency: "monthly", priority: 0.7 },
  { url: `${SITE_URL}/careers`, changeFrequency: "monthly", priority: 0.6 },
  { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.7 },
  { url: `${SITE_URL}/donate`, changeFrequency: "monthly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [...STATIC_ROUTES];

  try {
    const roles = await sanityClient.fetch<{ slug: string; _updatedAt?: string }[]>(
      `*[_type == "careerRole"]{ "slug": coalesce(slug.current, _id), _updatedAt }`,
    );
    for (const role of roles) {
      entries.push({
        url: `${SITE_URL}${careerRolePath(role.slug)}`,
        lastModified: role._updatedAt ? new Date(role._updatedAt) : undefined,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
    const programs = await sanityClient.fetch<
      { slug: string; category: string; _updatedAt?: string }[]
    >(
      `*[_type == "program" && defined(slug.current)]{
        "slug": slug.current,
        "category": category->slug.current,
        _updatedAt
      }`,
    );

    for (const p of programs ?? []) {
      if (!p.slug || !p.category) continue;
      entries.push({
        url: `${SITE_URL}/programs/${p.category}/${p.slug}`,
        lastModified: p._updatedAt ? new Date(p._updatedAt) : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    const posts = await sanityClient.fetch<
      { slug: string; publishedAt?: string; _updatedAt?: string }[]
    >(
      `*[_type == "blogPost" && defined(slug.current)]{
        "slug": slug.current,
        publishedAt,
        _updatedAt
      }`,
    );

    for (const post of posts ?? []) {
      if (!post.slug) continue;
      const lastMod = post.publishedAt || post._updatedAt;
      entries.push({
        url: `${SITE_URL}/blog/${post.slug}`,
        lastModified: lastMod ? new Date(lastMod) : undefined,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch (err) {
    console.warn("sitemap: Sanity fetch failed", err);
  }

  return entries;
}

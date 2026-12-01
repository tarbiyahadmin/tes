import type { MetadataRoute } from "next";
import { getSchoolRoutes, getSchoolSettings } from "@/lib/school";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, settings] = await Promise.all([
    getSchoolRoutes(),
    getSchoolSettings(),
  ]);
  return pages
    .filter((p) => !p.noIndex)
    .map((p) => ({
      url: new URL(
        p.slug.current === "home" ? "/" : `/${p.slug.current}`,
        settings.siteUrl,
      ).href,
      ...(p._updatedAt ? { lastModified: new Date(p._updatedAt) } : {}),
    }));
}

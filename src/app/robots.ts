import type { MetadataRoute } from "next";
import { getSchoolSettings } from "@/lib/school";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSchoolSettings();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", settings.siteUrl).href,
  };
}

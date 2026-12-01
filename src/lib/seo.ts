import type { SeoData } from "@/lib/sanityQueries";
import { DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/brand";

/** Resolve Open Graph / Twitter image from CMS SEO object or explicit override. */
export function resolveSeoImageUrl(seo?: SeoData | null, override?: string | null): string {
  if (override?.trim()) return absoluteUrl(override);
  const cmsUrl = seo?.ogImage?.asset?.url;
  if (cmsUrl) return absoluteUrl(cmsUrl);
  return DEFAULT_OG_IMAGE;
}

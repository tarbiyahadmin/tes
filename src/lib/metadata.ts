import type { Metadata } from "next";
import {
  DEFAULT_META_DESCRIPTION,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/brand";
import { resolveSeoImageUrl } from "@/lib/seo";
import type { SeoData } from "@/lib/sanityQueries";

export interface BuildMetadataOptions {
  title?: string | null;
  description?: string | null;
  seo?: SeoData | null;
  fallbackTitle?: string;
  fallbackDescription?: string;
  path?: string;
  imageUrl?: string | null;
  noIndex?: boolean;
}

/** Build Next.js Metadata from CMS SEO fields (replaces client-side PageSeo). */
export function buildMetadata({
  title,
  description,
  seo,
  fallbackTitle = SITE_NAME,
  fallbackDescription = DEFAULT_META_DESCRIPTION,
  path = "/",
  imageUrl,
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const resolvedTitle = title?.trim() || seo?.seoTitle?.trim() || fallbackTitle;
  const resolvedDescription =
    description?.trim() || seo?.metaDescription?.trim() || fallbackDescription;
  const canonical = absoluteUrl(path);
  const ogImage = resolveSeoImageUrl(seo, imageUrl);

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    alternates: { canonical },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_CA",
      type: "website",
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: [ogImage],
    },
  };
}

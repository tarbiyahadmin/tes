import type { Metadata } from "next";
import { getSchoolSettings, imageUrl, type SchoolPage } from "./school";

export async function schoolMetadata(page: SchoolPage): Promise<Metadata> {
  const settings = await getSchoolSettings();
  const path = page.slug.current === "home" ? "/" : `/${page.slug.current}`;
  const title = page.seoTitle || page.title;
  const description = page.metaDescription || settings.description;
  const image = imageUrl(page.ogImage);
  return {
    title,
    description,
    alternates: { canonical: new URL(path, settings.siteUrl).href },
    robots: { index: !page.noIndex, follow: true },
    openGraph: {
      title,
      description,
      url: new URL(path, settings.siteUrl).href,
      type: "website",
      siteName: settings.title,
      ...(image ? { images: [image] } : {}),
    },
    ...(image
      ? { twitter: { card: "summary_large_image", images: [image] } }
      : {}),
  };
}

import "server-only";
import { cache } from "react";
import type { PortableTextBlock } from "@portabletext/types";
import { sanityClient } from "./sanity";

export type SchoolLink = {
  _key?: string;
  label: string;
  to?: string;
  children?: SchoolLink[];
};
export type SchoolImage = {
  asset?: { _id?: string; _ref?: string; url?: string };
  alt?: string;
  caption?: string;
  crop?: { left: number; right: number; top: number; bottom: number };
  hotspot?: { x: number; y: number; width?: number; height?: number };
};
export type SchoolSection = {
  _key: string;
  heading?: string;
  headingLink?: string;
  layout: "text" | "cards" | "testimonials";
  body?: PortableTextBlock[];
  image?: SchoolImage;
  items?: {
    _key: string;
    title: string;
    body?: PortableTextBlock[];
    links?: SchoolLink[];
    image?: SchoolImage;
  }[];
  testimonials?: { _key: string; name: string; quote: string }[];
};
export type SchoolPage = {
  _id?: string;
  _updatedAt?: string;
  title: string;
  heading: string;
  slug: { current: string };
  noIndex?: boolean;
  hero?: {
    eyebrow?: string;
    subtitle?: string;
    links?: SchoolLink[];
    images?: SchoolImage[];
  };
  sections: SchoolSection[];
  forms?: {
    _key: string;
    title: string;
    url: string;
    statusMessage?: string;
    enabled?: boolean;
  }[];
  seoTitle?: string;
  metaDescription?: string;
  ogImage?: SchoolImage;
};
export type SchoolSettings = {
  title: string;
  siteUrl: string;
  description?: string;
  navLinks: SchoolLink[];
  logo?: SchoolImage;
  favicon?: SchoolImage;
  footerGroups: { _key: string; title: string; links: SchoolLink[] }[];
  footerTagline?: string;
  contactHeading?: string;
  address?: string;
  phone?: string;
  email?: string;
  copyright?: string;
  footerCredits?: PortableTextBlock[];
  mailingListForm?: {
    url: string;
    title: string;
    enabled?: boolean;
    statusMessage?: string;
  };
};
// Opt-in only for offline validation. Production always reads the published CMS.
async function snapshot() {
  return (await import("../../content/elementary.json")).default;
}
const image = `{asset->{_id,url},alt,caption,crop,hotspot}`;
const pageFields = ` _id, _updatedAt, title, heading, slug, noIndex, seoTitle, metaDescription, ogImage ${image},
  hero{eyebrow,subtitle,links,images[]${image}},
  sections[]{_key,heading,headingLink,layout,body,image ${image},items[]{_key,title,body,links,image ${image}},testimonials}, forms`;

export const getSchoolSettings = cache(async (): Promise<SchoolSettings> => {
  if (process.env.SANITY_OFFLINE === "1")
    return (await snapshot()).settings as unknown as SchoolSettings;
  const settings = await sanityClient.fetch<SchoolSettings>(
    `*[_id == "schoolSettings"][0]{title,siteUrl,description,navLinks,logo ${image},favicon ${image},footerGroups,footerTagline,contactHeading,address,phone,email,copyright,footerCredits,mailingListForm}`,
    {},
    { next: { revalidate: 60 } },
  );
  if (!settings)
    throw new Error("Publish the Tarbiyah Elementary site settings in Sanity.");
  return settings;
});
export const getSchoolPage = cache(
  async (slug: string): Promise<SchoolPage | null> => {
    if (process.env.SANITY_OFFLINE === "1")
      return (
        ((await snapshot()).pages.find(
          (p) => p.slug.current === slug,
        ) as unknown as SchoolPage) || null
      );
    return sanityClient.fetch<SchoolPage | null>(
      `*[_type == "schoolPage" && slug.current == $slug][0]{${pageFields}}`,
      { slug },
      { next: { revalidate: 60 } },
    );
  },
);
export const getSchoolRoutes = cache(
  async (): Promise<Pick<SchoolPage, "slug" | "_updatedAt" | "noIndex">[]> => {
    if (process.env.SANITY_OFFLINE === "1") return (await snapshot()).pages;
    return sanityClient.fetch(
      `*[_type == "schoolPage" && defined(slug.current)]{slug,_updatedAt,noIndex}`,
      {},
      { next: { revalidate: 60 } },
    );
  },
);

export function imageUrl(image?: SchoolImage) {
  return image?.asset?.url;
}
export function safeHref(href?: string) {
  return href && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href)
    ? href
    : undefined;
}

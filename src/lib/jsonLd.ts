import { DEFAULT_LOGO_URL, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/brand";
import { napWebsiteUrl, type BusinessNap } from "@/lib/nap";

/** Safely serialize JSON-LD (prevents script breakout). */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationJsonLd(nap: BusinessNap) {
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "School", "LocalBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: nap.name,
    url: napWebsiteUrl(),
    logo: DEFAULT_LOGO_URL,
    image: DEFAULT_OG_IMAGE,
    email: nap.email,
    ...(nap.telephone ? { telephone: nap.telephone } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: nap.streetAddress,
      addressLocality: nap.addressLocality,
      addressRegion: nap.addressRegion,
      ...(nap.postalCode ? { postalCode: nap.postalCode } : {}),
      addressCountry: nap.addressCountry,
    },
    ...(nap.latitude != null && nap.longitude != null
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: nap.latitude,
            longitude: nap.longitude,
          },
        }
      : {}),
    ...(nap.openingHours?.length ? { openingHours: nap.openingHours } : {}),
    ...(nap.sameAs.length ? { sameAs: nap.sameAs } : {}),
    areaServed: {
      "@type": "City",
      name: nap.addressLocality,
    },
  };
}

export function articleJsonLd(input: {
  title: string;
  description?: string;
  url: string;
  imageUrl?: string;
  datePublished?: string;
  author?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    url: input.url,
    mainEntityOfPage: input.url,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.author
      ? { author: { "@type": "Person", name: input.author } }
      : { author: { "@type": "Organization", name: SITE_NAME } }),
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: DEFAULT_LOGO_URL },
    },
  };
}

export function courseJsonLd(input: {
  name: string;
  description?: string;
  url: string;
  imageUrl?: string;
  providerName?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: input.name,
    description: input.description,
    url: input.url,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    provider: {
      "@type": "Organization",
      name: input.providerName ?? SITE_NAME,
      url: napWebsiteUrl(),
    },
  };
}

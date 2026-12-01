import { SITE_NAME, SITE_URL } from "@/lib/brand";

/**
 * Canonical business NAP — must match Google Business Profile exactly.
 * CMS site settings override these when filled; keep both in sync.
 */
export interface BusinessNap {
  name: string;
  /** Single-line street address for display */
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  /** Full multi-line or single-line display string */
  displayAddress: string;
  telephone: string;
  email: string;
  /** Optional WGS84 */
  latitude?: number;
  longitude?: number;
  /** Schema.org OpeningHoursSpecification-style strings, e.g. Mo-Fr 09:00-17:00 */
  openingHours?: string[];
  /** Google Business Profile URL */
  googleBusinessProfileUrl?: string;
  sameAs: string[];
}

/** Fallback NAP used when CMS fields are empty — update to match GBP. */
export const DEFAULT_BUSINESS_NAP: BusinessNap = {
  name: SITE_NAME,
  streetAddress: "Milton, Ontario",
  addressLocality: "Milton",
  addressRegion: "ON",
  postalCode: "",
  addressCountry: "CA",
  displayAddress: "Milton, Ontario, Canada",
  telephone: "",
  email: "academy@tarbiyah.ca",
  openingHours: undefined,
  googleBusinessProfileUrl: undefined,
  sameAs: [
    "https://www.instagram.com/tarbiyahacademy.ca/",
    "https://www.facebook.com/tarbiyahacademy.ca/",
  ],
};

export type CmsNapFields = {
  businessName?: string | null;
  footerAddress?: string | null;
  streetAddress?: string | null;
  addressLocality?: string | null;
  addressRegion?: string | null;
  postalCode?: string | null;
  addressCountry?: string | null;
  footerPhone?: string | null;
  footerEmail?: string | null;
  geoLatitude?: number | null;
  geoLongitude?: number | null;
  openingHours?: string[] | null;
  googleBusinessProfileUrl?: string | null;
  socialLinks?: { platform?: string; url?: string }[] | null;
};

/** Merge CMS site settings with defaults into one canonical NAP object. */
export function resolveBusinessNap(cms?: CmsNapFields | null): BusinessNap {
  const socialFromCms =
    cms?.socialLinks
      ?.map((s) => s.url?.trim())
      .filter((u): u is string => !!u) ?? [];

  const street = cms?.streetAddress?.trim() || DEFAULT_BUSINESS_NAP.streetAddress;
  const locality = cms?.addressLocality?.trim() || DEFAULT_BUSINESS_NAP.addressLocality;
  const region = cms?.addressRegion?.trim() || DEFAULT_BUSINESS_NAP.addressRegion;
  const postal = cms?.postalCode?.trim() || DEFAULT_BUSINESS_NAP.postalCode;
  const country = cms?.addressCountry?.trim() || DEFAULT_BUSINESS_NAP.addressCountry;

  const displayAddress =
    cms?.footerAddress?.trim() ||
    [street, [locality, region].filter(Boolean).join(", "), postal, country === "CA" ? "Canada" : country]
      .filter(Boolean)
      .join(", ");

  const gbp = cms?.googleBusinessProfileUrl?.trim();
  const sameAs = [
    ...new Set([
      ...socialFromCms,
      ...(gbp ? [gbp] : []),
      ...DEFAULT_BUSINESS_NAP.sameAs,
    ]),
  ].filter(Boolean);

  return {
    name: cms?.businessName?.trim() || DEFAULT_BUSINESS_NAP.name,
    streetAddress: street,
    addressLocality: locality,
    addressRegion: region,
    postalCode: postal,
    addressCountry: country,
    displayAddress,
    telephone: cms?.footerPhone?.trim() || DEFAULT_BUSINESS_NAP.telephone,
    email: cms?.footerEmail?.trim() || DEFAULT_BUSINESS_NAP.email,
    latitude: cms?.geoLatitude ?? DEFAULT_BUSINESS_NAP.latitude,
    longitude: cms?.geoLongitude ?? DEFAULT_BUSINESS_NAP.longitude,
    openingHours: cms?.openingHours?.filter(Boolean)?.length
      ? cms.openingHours.filter((h): h is string => !!h?.trim())
      : DEFAULT_BUSINESS_NAP.openingHours,
    googleBusinessProfileUrl: gbp || DEFAULT_BUSINESS_NAP.googleBusinessProfileUrl,
    sameAs,
  };
}

export function napWebsiteUrl(): string {
  return `${SITE_URL}/`;
}

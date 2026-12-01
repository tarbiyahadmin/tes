import bannerImage from "@/assets/banner.png";
import siteLogo from "@/assets/images/svg/logo-w256.webp";

/** Tarbiyah Academy site-wide branding */
export const SITE_NAME = "Tarbiyah Academy";
export const SEO_TITLE_SUFFIX = ` | ${SITE_NAME}`;

/** Production site origin used for absolute sitemap, OG, and canonical URLs */
export const SITE_URL = "https://tarbiyahacademy.ca";

function bundledAssetUrl(mod: string | { src: string }): string {
  const src = typeof mod === "string" ? mod : mod.src;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith("/") ? src : `/${src}`}`;
}

/** Default social / Open Graph image */
export const DEFAULT_OG_IMAGE = bundledAssetUrl(bannerImage);

/** Absolute logo URL for schema markup */
export const DEFAULT_LOGO_URL = bundledAssetUrl(siteLogo);

export const DEFAULT_META_DESCRIPTION =
  "Islamic weekend school for youth — Qur'an, Arabic, and Islamic studies at Tarbiyah Academy in Milton, Ontario.";

/** Build an absolute URL from a path or return absolute URLs unchanged. */
export function absoluteUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl?.trim()) return `${SITE_URL}/`;
  const value = pathOrUrl.trim();
  if (/^https?:\/\//i.test(value)) return value.replace(/\/+$/, "") || SITE_URL;
  const path = value.startsWith("/") ? value : `/${value}`;
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.replace(/\/+$/, "")}`;
}

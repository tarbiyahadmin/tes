import { ContactPage } from "@/views/Contact";
import { getSiteSettings } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";
import { resolveBusinessNap } from "@/lib/nap";

export const revalidate = 300;

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();
  const nap = resolveBusinessNap(siteSettings);
  const contactSeo = siteSettings?.contactSeo;
  return buildMetadata({
    seo: contactSeo,
    fallbackTitle: `Contact${SEO_TITLE_SUFFIX}`,
    fallbackDescription: `Contact ${nap.name} in ${nap.addressLocality}, ${nap.addressRegion}. Find our address, phone, and email.`,
    path: "/contact",
  });
}

export default async function Page() {
  const siteSettings = await getSiteSettings();
  return <ContactPage siteSettings={siteSettings} />;
}

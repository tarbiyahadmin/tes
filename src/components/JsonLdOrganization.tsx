import type { SiteSettings } from "@/lib/sanityQueries";
import { DEFAULT_META_DESCRIPTION } from "@/lib/brand";
import { napWebsiteUrl, resolveBusinessNap } from "@/lib/nap";
import { organizationJsonLd } from "@/lib/jsonLd";
import { JsonLdScript } from "@/components/JsonLdScript";

interface JsonLdOrganizationProps {
  siteSettings?: SiteSettings | null;
}

/** Site-wide JSON-LD: EducationalOrganization + School + LocalBusiness NAP. */
export function JsonLdOrganization({ siteSettings }: JsonLdOrganizationProps) {
  const nap = resolveBusinessNap(siteSettings);
  const data = {
    ...organizationJsonLd(nap),
    description: DEFAULT_META_DESCRIPTION,
    url: napWebsiteUrl(),
  };

  return <JsonLdScript data={data} />;
}

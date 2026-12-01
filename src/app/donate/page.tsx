import { DonatePage } from "@/views/Donate";
import { getDonatePage } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const donatePage = await getDonatePage();
  return buildMetadata({
    seo: donatePage?.seo,
    fallbackTitle: `Donate${SEO_TITLE_SUFFIX}`,
    path: "/donate",
  });
}

export default async function Page() {
  const donatePage = await getDonatePage();
  return <DonatePage donatePage={donatePage} />;
}

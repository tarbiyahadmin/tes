import { FinancialAidPage } from "@/views/FinancialAid";
import { getFinancialAidPage } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const financialAidPage = await getFinancialAidPage();
  return buildMetadata({
    seo: financialAidPage?.seo,
    fallbackTitle: `Financial Aid${SEO_TITLE_SUFFIX}`,
    path: "/financial-aid",
  });
}

export default async function Page() {
  const financialAidPage = await getFinancialAidPage();
  return <FinancialAidPage financialAidPage={financialAidPage} />;
}

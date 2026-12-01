import { CareersPage } from "@/views/Careers";
import { getCareersPage, getCareerRoles } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const careersPage = await getCareersPage();
  return buildMetadata({
    seo: careersPage?.seo,
    fallbackTitle: `Careers & Volunteer${SEO_TITLE_SUFFIX}`,
    path: "/careers",
  });
}

export default async function Page() {
  const [careersPage, careerRoles] = await Promise.all([
    getCareersPage(),
    getCareerRoles(),
  ]);
  return <CareersPage careersPage={careersPage} careerRoles={careerRoles} />;
}

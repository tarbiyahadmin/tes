import { HomePage } from "@/views/Index";
import {
  getHomepage,
  getAboutPageForHome,
  getProgramCategories,
} from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const homepage = await getHomepage();
  return buildMetadata({
    seo: homepage?.seo,
    fallbackTitle: `${SITE_NAME} | Islamic Weekend School in Milton`,
    path: "/",
  });
}

export default async function Page() {
  const [homepage, aboutPage, programCategories] = await Promise.all([
    getHomepage(),
    getAboutPageForHome(),
    getProgramCategories(),
  ]);

  return (
    <HomePage
      homepage={homepage}
      aboutPage={aboutPage}
      programCategories={programCategories}
    />
  );
}

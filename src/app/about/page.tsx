import { AboutPage } from "@/views/About";
import { getAboutPage, getHomepage } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const aboutPage = await getAboutPage();
  return buildMetadata({
    seo: aboutPage?.seo,
    fallbackTitle: `About Us${SEO_TITLE_SUFFIX}`,
    path: "/about",
  });
}

export default async function Page() {
  const [aboutPage, homepage] = await Promise.all([getAboutPage(), getHomepage()]);
  return <AboutPage aboutPage={aboutPage} homepage={homepage} />;
}

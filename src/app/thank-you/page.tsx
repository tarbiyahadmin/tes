import { ThankYouPage } from "@/views/ThankYou";
import { getThankYouPage } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { SEO_TITLE_SUFFIX, SITE_NAME } from "@/lib/brand";

export const revalidate = 300;

export async function generateMetadata() {
  const data = await getThankYouPage();
  const title = data?.title?.trim() || "Thank you";
  return buildMetadata({
    seo: data?.seo,
    fallbackTitle: `${title}${SEO_TITLE_SUFFIX}`,
    fallbackDescription: `Your submission was received. We appreciate you taking the time to connect with ${SITE_NAME}.`,
    path: "/thank-you",
    noIndex: true,
  });
}

export default async function Page() {
  const data = await getThankYouPage();
  return <ThankYouPage data={data} />;
}

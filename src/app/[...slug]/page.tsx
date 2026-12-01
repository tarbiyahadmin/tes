import { notFound } from "next/navigation";
import { getSchoolPage, getSchoolRoutes } from "@/lib/school";
import { schoolMetadata } from "@/lib/schoolMetadata";
import { SchoolPage } from "@/views/SchoolPage";
export const revalidate = 60;
export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getSchoolRoutes())
    .filter((p) => p.slug.current !== "home")
    .map((p) => ({ slug: p.slug.current.split("/") }));
}
type Props = { params: Promise<{ slug: string[] }> };
async function pageSlug(params: Props["params"]) {
  try {
    return (await params).slug
      .map((segment) => decodeURIComponent(segment))
      .join("/");
  } catch {
    return "";
  }
}
export async function generateMetadata({ params }: Props) {
  const page = await getSchoolPage(await pageSlug(params));
  return page ? schoolMetadata(page) : {};
}
export default async function ContentPage({ params }: Props) {
  const page = await getSchoolPage(await pageSlug(params));
  if (!page) notFound();
  return <SchoolPage page={page} />;
}

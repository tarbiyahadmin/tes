import { notFound } from "next/navigation";
import { getSchoolPage } from "@/lib/school";
import { schoolMetadata } from "@/lib/schoolMetadata";
import { SchoolPage } from "@/views/SchoolPage";
export const revalidate = 60;
export async function generateMetadata() {
  const page = await getSchoolPage("home");
  return page ? schoolMetadata(page) : {};
}
export default async function Home() {
  const page = await getSchoolPage("home");
  if (!page) notFound();
  return <SchoolPage page={page} />;
}

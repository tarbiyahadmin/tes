import { notFound } from "next/navigation";
import { getSchoolPage } from "@/lib/school";
import { HomePage } from "@/views/HomePage";
import "./concepts.css";

const concepts = ["courtyard", "studio", "yearbook"] as const;
export const dynamicParams = false;
export const revalidate = 60;
export const metadata = { robots: { index: false, follow: false } };
export function generateStaticParams() {
  return concepts.map(concept => ({ concept }));
}

export default async function ConceptPreview({ params }: { params: Promise<{ concept: string }> }) {
  const { concept: slug } = await params;
  const concept = concepts.find(name => name === slug);
  if (!concept) notFound();
  const page = await getSchoolPage("home");
  if (!page) notFound();
  return <HomePage page={page} concept={concept} />;
}

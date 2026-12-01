import { notFound } from "next/navigation";
import { CareersPage } from "@/views/Careers";
import { getCareerRole, getCareerRoles, getCareersPage } from "@/lib/sanityQueries";
import { buildMetadata } from "@/lib/metadata";
import { careerRolePath } from "@/lib/routes";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCareerRoles()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const role = await getCareerRole((await params).slug);
  if (!role) notFound();
  return buildMetadata({
    title: role.title,
    description: role.description,
    path: careerRolePath(role.slug),
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [role, careersPage] = await Promise.all([getCareerRole(slug), getCareersPage()]);
  if (!role) notFound();
  return <CareersPage careersPage={careersPage} careerRoles={[]} role={role} />;
}

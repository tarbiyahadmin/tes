import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FormPageShell } from "@/components/forms/FormPageShell";
import { PageTitle } from "@/components/layout/PageTitle";
import type { FormPageDoc } from "@/lib/sanityQueries";

export interface FormPageViewProps {
  page: FormPageDoc | null;
  slug: string;
}

export function FormPageView({ page }: FormPageViewProps) {
  if (!page) {
    return (
      <div className="container py-20">
        <PageTitle title="Form not found" subtitle="This form page may have been moved or removed." />
        <div className="mt-10 flex justify-center">
          <Button asChild variant="default" className="rounded-2xl font-semibold">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <FormPageShell
      title={page.title}
      intro={page.intro}
      embedSource={page.embedFormUrl}
    />
  );
}

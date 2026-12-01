import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/layout/PageTitle";
import { DecorativeArabic } from "@/components/layout/DecorativeArabic";
import { SITE_NAME } from "@/lib/brand";
import { MetaCompleteRegistration } from "@/components/MetaCompleteRegistration";
import type { ThankYouPageDoc } from "@/lib/sanityQueries";

export interface ThankYouPageProps {
  data: ThankYouPageDoc | null;
}

export function ThankYouPage({ data }: ThankYouPageProps) {
  const title = data?.title?.trim() || "Thank you";
  const subtitle =
    data?.subtitle?.trim() ||
    `Your submission was received. We appreciate you taking the time to connect with ${SITE_NAME}.`;
  const body = data?.body;
  const ctaLabel = data?.primaryCtaLabel?.trim() || "Back to home";
  const ctaPath = data?.primaryCtaPath?.trim() || "/";

  return (
    <main className="section-soft-radial section-y relative overflow-hidden">
      <MetaCompleteRegistration />
      <DecorativeArabic variant="full" opacity={0.034} />
      <div className="container relative z-10">
        <div>
          <PageTitle title={title} subtitle={subtitle} />

          {body && body.length > 0 && (
            <div className="prose prose-lg mt-8 max-w-none text-left prose-p:text-muted-foreground mb-10 md:mt-10">
              <PortableText value={body} />
            </div>
          )}

          <div className="mt-10 flex justify-center md:mt-12">
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-2xl border-primary/24 bg-background/85 px-10 py-6 text-base font-medium shadow-sm backdrop-blur-sm hover:border-primary/34 hover:bg-primary/[0.07]"
            >
              <Link href={ctaPath.startsWith("/") ? ctaPath : `/${ctaPath}`}>{ctaLabel}</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

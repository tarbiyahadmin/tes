import Link from "next/link";
import { PageTitle } from "@/components/layout/PageTitle";
import { JsonLdScript } from "@/components/JsonLdScript";
import type { SiteSettings } from "@/lib/sanityQueries";
import { resolveBusinessNap } from "@/lib/nap";
import { CtaLink } from "@/components/CtaLink";
import { organizationJsonLd } from "@/lib/jsonLd";

export interface ContactPageProps {
  siteSettings: SiteSettings | null;
}

/** Dedicated contact / location page for local SEO and consistent NAP. */
export function ContactPage({ siteSettings }: ContactPageProps) {
  const nap = resolveBusinessNap(siteSettings);

  return (
    <main className="section-y relative overflow-hidden bg-background">
      <JsonLdScript data={organizationJsonLd(nap)} />
      <div className="container relative z-10">
        <div>
          <PageTitle
            title="Contact"
            subtitle={`Reach ${nap.name} — we welcome families exploring Qur'an, Arabic, and Islamic studies programs.`}
          />
        </div>

        <section
          id="location"
          className="mt-12 rounded-2xl border border-border/50 bg-card/80 p-6 shadow-sm md:mt-16 md:p-8"
          aria-labelledby="contact-location-heading"
        >
          <h2 id="contact-location-heading" className="heading-section-sm mb-6">
            Location & contact
          </h2>
          <dl className="space-y-4 text-base text-muted-foreground md:text-lg">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-foreground">Name</dt>
              <dd className="mt-1 font-medium text-foreground">{nap.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-foreground">Address</dt>
              <dd className="mt-1">{nap.displayAddress}</dd>
            </div>
            {nap.telephone ? (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-foreground">Phone</dt>
                <dd className="mt-1">
                  <a className="text-primary hover:underline" href={`tel:${nap.telephone.replace(/[^\d+]/g, "")}`}>
                    {nap.telephone}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-foreground">Email</dt>
              <dd className="mt-1">
                <a className="text-primary hover:underline" href={`mailto:${nap.email}`}>
                  {nap.email}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink label="View programs" to="/programs" variant="primary" compact />
            <CtaLink label="About us" to="/about" variant="accent" compact />
          </div>
        </section>

        <p className="mt-10 text-center text-sm text-muted-foreground md:text-left">
          Looking for registration? Visit our{" "}
          <Link href="/programs" className="font-medium text-primary hover:underline">
            programs
          </Link>{" "}
          page or learn more{" "}
          <Link href="/about" className="font-medium text-primary hover:underline">
            about Tarbiyah Academy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

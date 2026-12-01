import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PortableText } from "@portabletext/react";
import { careerRolePath, formPagePath } from "@/lib/routes";
import { CtaLink } from "@/components/CtaLink";
import { PageTitle } from "@/components/layout/PageTitle";
import { DecorativeArabic } from "@/components/layout/DecorativeArabic";
import { ScheduleBlocks, enrollmentPlansSectionTitle } from "@/components/ScheduleBlocks";
import { SITE_NAME } from "@/lib/brand";
import type { CareersPage as CareersPageDoc, CareerRole } from "@/lib/sanityQueries";

export interface CareersPageProps {
  careersPage: CareersPageDoc | null;
  careerRoles: CareerRole[];
  role?: CareerRole | null;
}

export function CareersPage({ careersPage: careersPageData, careerRoles: roles, role = null }: CareersPageProps) {
  const pageTitle = careersPageData?.title ?? "Career & Volunteer Opportunities";
  const pageSubtitle = careersPageData?.subtitle ?? "Join our team and make a meaningful impact in the community through Qur'anic education.";
  const whyWorkAtAcademy = careersPageData?.whyWorkAtAcademy;
  const applyFormTitle = careersPageData?.applyFormTitle ?? "Apply for this Position";
  const introContent = careersPageData?.introContent;
  const applicationPath =
    role?.applicationFormPage?.slug != null ? formPagePath(role.applicationFormPage.slug) : null;
  const infoCards = role?.infoCards ?? [];
  const scheduleBlocks = role?.scheduleBlocks ?? [];

  return (
    <main className="section-soft-radial section-y relative overflow-hidden">
      <DecorativeArabic variant="full" opacity={0.034} />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_62%_at_52%_48%,transparent_20%,hsl(var(--background)/0.78)_100%)]"
        aria-hidden
      />
      <div className="container relative z-10">
        <div className="mb-16">
          <PageTitle title={pageTitle} subtitle={pageSubtitle} />
          {introContent && introContent.length > 0 && (
            <div className="prose prose-lg mx-auto mt-8 max-w-3xl text-center prose-p:text-muted-foreground">
              <PortableText value={introContent} />
            </div>
          )}
        </div>

        {whyWorkAtAcademy && (
          <section className="mx-auto mb-16 max-w-3xl">
            <h2 className="text-2xl font-bold text-foreground mb-4 text-center">Why Work at {SITE_NAME}?</h2>
            <p className="text-muted-foreground whitespace-pre-line text-center">{whyWorkAtAcademy}</p>
          </section>
        )}

        {!role ? (
          <div className="mx-auto flex flex-col gap-8">
            {roles.map((r) => {
              return (
                <Link key={r._id} href={careerRolePath(r.slug)} className="block">
                  <Card
                    className="h-full cursor-pointer border-border/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <CardContent className="space-y-5 p-8 md:p-10">
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            r.type === "Volunteer" ? "bg-accent/20 text-accent-foreground" : "bg-primary/10 text-primary"
                          }`}
                        >
                          {r.type}
                        </span>
                        {r.location && <span className="text-sm text-muted-foreground">{r.location}</span>}
                      </div>
                      <h3 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{r.title}</h3>
                      <p className="max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">{r.description}</p>
                      <span className={buttonVariants({ variant: "link", className: "p-0 h-auto text-primary font-medium" })}>
                        View Details <span aria-hidden className="ml-1">→</span>
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <div>
            <Link href="/careers" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
              <span aria-hidden>×</span> Back to all positions
            </Link>
            {role && (
              <>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${role.type === "Volunteer" ? "bg-accent/20 text-accent-foreground" : "bg-primary/10 text-primary"}`}>{role.type}</span>
                <h2 className="mt-4 mb-3 text-4xl font-bold tracking-tight text-foreground md:text-5xl">{role.title}</h2>
                {role.location && <p className="mb-3 text-sm text-muted-foreground">{role.location}</p>}
                <p className="mb-10 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{role.description}</p>

                {infoCards.length > 0 ? (
                  <section className="mb-12 md:mb-14">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {infoCards.map((card, i) => (
                        <Card key={`${card.title}-${i}`} className="border-border/50 bg-card/80 shadow-sm">
                          <CardContent className="space-y-1.5 p-5 md:p-6">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{card.title}</p>
                            <p className="text-sm font-medium leading-relaxed text-foreground md:text-base">{card.text}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </section>
                ) : null}

                {role.responsibilities && role.responsibilities.length > 0 && (
                  <section className="mb-10">
                    <h3 className="mb-4 text-2xl font-semibold text-foreground">Responsibilities</h3>
                    <ul className="space-y-3">
                      {role.responsibilities.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-base text-muted-foreground">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {role.requirements && role.requirements.length > 0 && (
                  <section className="mb-10">
                    <h3 className="mb-4 text-2xl font-semibold text-foreground">Requirements</h3>
                    <ul className="space-y-3">
                      {role.requirements.map((req, i) => (
                        <li key={i} className="flex items-start gap-3 text-base text-muted-foreground">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {scheduleBlocks.length > 0 ? (
                  <section className="mb-12 md:mb-14">
                    <h2 className="heading-section-sm mb-6">{enrollmentPlansSectionTitle(scheduleBlocks, "Schedule")}</h2>
                    <ScheduleBlocks blocks={scheduleBlocks} />
                  </section>
                ) : null}

                <section className="mt-12">
                  <h3 className="mb-3 text-3xl font-semibold text-foreground">{applyFormTitle}</h3>
                  <p className="mb-5 text-base text-muted-foreground">
                    Click the button below to submit your application via our form.
                  </p>
                  {applicationPath ? (
                    <CtaLink label="Apply for this Position" to={applicationPath} isExternal={false} variant="accent" />
                  ) : (
                    <p className="text-muted-foreground text-sm">No application form URL is configured for this role.</p>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

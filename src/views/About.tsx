import type { ComponentProps } from "react";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { Card, CardContent } from "@/components/ui/card";
import { PageTitle } from "@/components/layout/PageTitle";
import type { AboutPage as AboutPageDoc, AboutTeacher, AboutGraduate, Homepage } from "@/lib/sanityQueries";
import { urlForSized } from "@/lib/sanity";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { editorialPhotos } from "@/lib/siteAssets";
import { HorizontalScroller } from "@/components/HorizontalScroller";

const [photoEditorialA, photoEditorialB, photoEditorialC, photoEditorialD] = editorialPhotos;

export interface AboutPageProps {
  aboutPage: AboutPageDoc | null;
  homepage: Homepage | null;
}

export function AboutPage({ aboutPage, homepage }: AboutPageProps) {
  const testimonials = homepage?.testimonials ?? [];
  const testimonialsSectionTitle = homepage?.testimonialsSectionTitle ?? "What Families Say";

  const editorialPhotoUrls = (() => {
    const fromCms = (homepage?.editorialPhotos ?? [])
      .map((img) => {
        if (img && typeof img === "object" && "asset" in img && img.asset) {
          return urlForSized(img as never, 960, 720, 72, "max");
        }
        return null;
      })
      .filter((u): u is string => !!u);
    const defaults = [photoEditorialA, photoEditorialB, photoEditorialC, photoEditorialD];
    const base = fromCms.length >= 2 ? fromCms : defaults;
    return [0, 1, 2, 3].map((i) => base[i] ?? defaults[i]);
  })();

  const pageTitle = aboutPage?.title ?? "About Us";
  const pageSubtitle = aboutPage?.subtitle;
  const sections = [
    { title: "Our Story", content: aboutPage?.ourStory },
    { title: "Our Mission", content: aboutPage?.ourMission },
    { title: "Our Vision", content: aboutPage?.ourVision },
    { title: "Our Approach", content: aboutPage?.ourApproach },
  ].filter((s) => s.content);
  const ourValuesCards = Array.isArray(aboutPage?.ourValues) ? aboutPage.ourValues : [];

  const teachers = (aboutPage?.teachers ?? []) as AboutTeacher[];
  const graduates = (aboutPage?.graduates ?? []) as AboutGraduate[];

  return (
    <main className="section-y relative overflow-hidden bg-background">
      <section className="relative z-10 mb-12 md:mb-16">
        <div className="container">
          <div>
            <PageTitle title={pageTitle} subtitle={pageSubtitle?.trim() ? pageSubtitle : undefined} />
          </div>
        </div>
      </section>

      <div className="container relative z-10">

        {sections.length > 0 && (
          <div className="mb-20 space-y-14 md:mb-28 md:space-y-20">
            {sections.map((s, i) => {
              const imgUrl = editorialPhotoUrls[i % 4];
              const layout = i % 3;
              return (
                <section
                  key={s.title}
                  className="w-full"
                >
                  <h2 className="heading-section-sm mb-6">{s.title}</h2>
                  {layout === 0 && (
                    <div className="grid min-w-0 gap-8 md:grid-cols-2 md:items-start md:gap-10">
                      <p className="text-base leading-relaxed text-muted-foreground whitespace-pre-line md:text-lg">
                        {s.content}
                      </p>
                      <EditorialImage variant="feature" src={imgUrl} alt="" loading="lazy" />
                    </div>
                  )}
                  {layout === 1 && (
                    <>
                      <p className="text-base leading-relaxed text-muted-foreground whitespace-pre-line md:text-lg">
                        {s.content}
                      </p>
                      <div className="mt-8 md:mt-10">
                        <EditorialImage variant="inline" src={imgUrl} alt="" loading="lazy" />
                      </div>
                    </>
                  )}
                  {layout === 2 && (
                    <div className="grid min-w-0 gap-8 md:grid-cols-2 md:items-center md:gap-10">
                      <EditorialImage
                        variant="feature"
                        src={imgUrl}
                        alt=""
                        loading="lazy"
                        wrapperClassName="order-2 md:order-1"
                      />
                      <p className="order-1 text-base leading-relaxed text-muted-foreground whitespace-pre-line md:order-2 md:text-lg">
                        {s.content}
                      </p>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* Testimonials - minimal layout: quote + attribution */}
        {testimonials.length > 0 && (
          <section className="mb-20 md:mb-28">
            <h2 className="heading-section-sm mb-8">{testimonialsSectionTitle}</h2>
            <div className="w-full space-y-12 md:space-y-16">
              {testimonials.map((t, i) => (
                <blockquote key={t.name ?? i} className="py-2">
                  <p className="font-sans text-lg font-normal leading-relaxed tracking-tight text-foreground md:text-xl md:leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-4 font-semibold text-foreground">
                    {t.name}
                    {t.role ? (
                      <span className="ml-2 text-base font-normal text-muted-foreground">— {t.role}</span>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Our Values */}
        {ourValuesCards.length > 0 && (
          <section className="mb-20 md:mb-28">
            <h2 className="heading-section-sm mb-8">Our Values</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {ourValuesCards.map((v, i) => {
                return (
                  <div key={v.title + i} className="space-y-3">
                    <h3 className="text-lg font-semibold text-foreground">{v.title}</h3>
                    {v.description && <p className="text-sm leading-relaxed text-muted-foreground">{v.description}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Teachers */}
        {teachers.length > 0 && (
          <section className="mb-20 md:mb-28">
            <h2 className="heading-section-sm mb-6">Our Teachers</h2>
            <p className="text-muted-foreground mb-6 w-full">
              Meet the dedicated instructors guiding our students on their Qur&apos;anic journey.
            </p>
            <HorizontalScroller className="flex gap-6 overflow-x-auto pb-2 -mx-2 px-2 md:mx-0 md:px-0 scrollbar-thin">
              {teachers.map((t) => {
                const photoUrl = t.photo?.asset?.url ? urlForSized(t.photo, 360, 360) : null;
                return (
                  <Card
                    key={t.name}
                    className="min-w-[280px] max-w-[300px] flex-shrink-0 border-border/60 bg-card/80 backdrop-blur-sm"
                  >
                    <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                      {photoUrl && (
                        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full">
                          <img src={photoUrl} alt={t.name} loading="lazy" className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-foreground">{t.name}</h3>
                        {t.role && <p className="text-sm text-primary mt-0.5">{t.role}</p>}
                        {t.oneLineDescription && (
                          <p className="text-sm text-muted-foreground mt-1">{t.oneLineDescription}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </HorizontalScroller>
          </section>
        )}

        {/* Graduates */}
        {graduates.length > 0 && (
          <section>
            <h2 className="heading-section-sm mb-6">Our Graduates</h2>
            <p className="text-muted-foreground mb-6 w-full">
              A glimpse of the students who have completed their studies with us.
            </p>
            <HorizontalScroller className="flex gap-6 overflow-x-auto pb-2 -mx-2 px-2 md:mx-0 md:px-0 scrollbar-thin">
              {graduates.map((g) => {
                const photoUrl = g.photo?.asset?.url ? urlForSized(g.photo, 360, 360) : null;
                return (
                  <Card
                    key={g.name}
                    className="min-w-[260px] max-w-[280px] flex-shrink-0 border-border/60 bg-card/80 backdrop-blur-sm"
                  >
                    <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                      {photoUrl && (
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full">
                          <img src={photoUrl} alt={g.name} loading="lazy" className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-foreground">{g.name}</h3>
                        {g.title && <p className="text-sm text-primary mt-0.5">{g.title}</p>}
                        {g.yearOfGraduation && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Class of {g.yearOfGraduation}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </HorizontalScroller>
          </section>
        )}

        {aboutPage?.additionalContent && aboutPage.additionalContent.length > 0 && (
          <section className="mt-14">
            <div className="prose prose-lg max-w-none prose-p:text-muted-foreground">
              <PortableText value={aboutPage.additionalContent as ComponentProps<typeof PortableText>["value"]} />
            </div>
          </section>
        )}

        <section className="mt-16 border-t border-border/50 pt-10 md:mt-20 md:pt-12">
          <h2 className="heading-section-sm mb-4">Visit or contact us</h2>
          <p className="max-w-2xl text-muted-foreground md:text-lg">
            Find our address, phone, and email on the contact page — or explore programs for your family.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95"
            >
              Contact & location
            </Link>
            <Link
              href="/programs"
              className="inline-flex rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              View programs
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

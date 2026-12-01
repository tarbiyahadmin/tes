import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CtaLink } from "@/components/CtaLink";
import { HeroCollage } from "@/components/layout/HeroCollage";
import { HeroBackground } from "@/components/layout/HeroBackground";
import { SectionBackdrop } from "@/components/layout/SectionBackdrop";
import { CtaBandHeading } from "@/components/layout/CtaBandHeading";
import { DecorativeArabic } from "@/components/layout/DecorativeArabic";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { HomeProgramCarousel } from "@/components/home/HomeProgramCarousel";
import { TestimonialCarousel } from "@/components/home/TestimonialCarousel";
import { editorialPhotos, ctaBandPhoto } from "@/lib/siteAssets";
import { SITE_NAME } from "@/lib/brand";
import type { AboutTeacher, AboutPageHomeSummary, Homepage, ProgramCategory } from "@/lib/sanityQueries";
import { resolveCtaButtonTarget } from "@/lib/ctaDestinations";
import { urlForSized } from "@/lib/sanity";

const [photoEditorialA, photoEditorialB, photoEditorialC, photoEditorialD] = editorialPhotos;

export interface HomePageProps {
  homepage: Homepage | null;
  aboutPage: AboutPageHomeSummary | null;
  programCategories: ProgramCategory[];
}

export function HomePage({ homepage, aboutPage, programCategories }: HomePageProps) {
  const heroEyebrow = homepage?.heroEyebrow ?? `— ${SITE_NAME} —`;
  const heroTitle = homepage?.heroTitle ?? "Weekend Islamic Education for Youth";
  const heroSubtitle =
    homepage?.heroSubtitle ??
    "A welcoming weekend school where young Muslims build strong foundations in Qur'an, Arabic, and authentic Islamic studies.";
  const heroCtaButtons = homepage?.heroCtaButtons?.length ? homepage.heroCtaButtons : [];
  const programsSectionTitle = homepage?.programsSectionTitle ?? "Our Programs";
  const programsSectionSubtitle =
    homepage?.programsSectionSubtitle ??
    "Explore weekend tracks in Qur'an, Arabic, and Islamic studies—structured for youth and taught with care.";
  const featuredPrograms = homepage?.featuredPrograms ?? [];
  const viewAllProgramsLabel = homepage?.viewAllProgramsLabel ?? "View All Programs";

  const categoryOrder = new Map(programCategories.map((c, i) => [c.slug, c.sortOrder ?? i]));
  const allCategories = (() => {
    const bySlug = new Map<string, string>();
    for (const p of featuredPrograms as { category?: { slug?: string; title?: string } }[]) {
      const slug = p.category?.slug;
      if (slug && !bySlug.has(slug)) bySlug.set(slug, p.category?.title ?? slug);
    }
    return [...bySlug.entries()]
      .sort(([a], [b]) => (categoryOrder.get(a) ?? 999) - (categoryOrder.get(b) ?? 999))
      .map(([slug, title]) => ({ slug, title }));
  })();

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
  const whyChooseUsSectionTitle = homepage?.whyChooseUsSectionTitle ?? "Why Choose Us";
  const whyChooseUsSectionSubtitle =
    homepage?.whyChooseUsSectionSubtitle ??
    "We are committed to meaningful weekend learning in a safe, nurturing environment for every student.";
  const whyChooseUsItems = homepage?.whyChooseUsItems ?? [];
  const ctaTitle = homepage?.ctaTitle ?? "Register for the Weekend Program";
  const ctaSubtitle =
    homepage?.ctaSubtitle ??
    "Enroll your child in a weekend track and join a community focused on faith, character, and lifelong learning.";
  const footerNote = homepage?.footerNote;
  const ctaButtons = homepage?.ctaButtons?.length ? homepage.ctaButtons : [];

  const testimonialsSectionTitle = homepage?.testimonialsSectionTitle ?? "What Families Say";
  const testimonials = homepage?.testimonials ?? [];

  const aboutSectionTitle = aboutPage?.title ?? "About Us";
  const aboutSectionSubtitle = aboutPage?.subtitle ?? "";
  const aboutTextFull = aboutPage?.instituteText ?? aboutPage?.ourStory ?? "";
  const homeTeachers = (aboutPage?.teachers ?? []) as AboutTeacher[];
  const showAboutSection = !!aboutPage;
  const aboutFeaturedImage = editorialPhotoUrls[0] ?? photoEditorialC;

  return (
    <main className="relative">
      <div className="editorial-grid pointer-events-none fixed inset-0 z-0 opacity-[0.72]" aria-hidden />
      {/* Hero — atmospheric gradients + integrated photo composition */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-background">
        <HeroBackground />
        <div className="hero-editorial-grid pointer-events-none absolute inset-0 z-[1] opacity-70" />

        <div className="container relative z-10 py-16 md:py-20 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-6 xl:gap-10">
            <div className="relative z-20 order-1 max-w-xl space-y-7 text-left lg:max-w-[42rem]">
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-primary md:text-sm">
                {heroEyebrow}
              </p>
              <h1 className="hero-headline-gradient">{heroTitle}</h1>
              <p className="max-w-xl text-lg leading-[1.85] text-muted-foreground md:text-xl md:leading-[1.9]">
                {heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-3.5 pt-2">
                {heroCtaButtons.map((btn, i) => {
                  const to = resolveCtaButtonTarget(btn);
                  if (!to) return null;
                  return (
                    <CtaLink
                      key={`${to}-${i}`}
                      label={btn.label}
                      to={to}
                      variant={btn.variant ?? "primary"}
                      compact
                    />
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 order-2 flex justify-center lg:order-2 lg:justify-end lg:pr-0">
              <HeroCollage />
            </div>
          </div>
        </div>
      </section>

      {/* Our Programs */}
      <section className="section-y relative overflow-hidden bg-background">
        <SectionBackdrop depth="programs" arabic arabicTint="red" arabicOpacity={0.028} />
        <div className="container relative z-10">
          <div className="mb-16 text-center md:mb-20">
            <h2 className="heading-section">{programsSectionTitle}</h2>
            <p className="heading-section-sub mt-6">{programsSectionSubtitle}</p>
          </div>

          {featuredPrograms.length > 0 ? <HomeProgramCarousel programs={featuredPrograms} categories={allCategories} /> : null}
          <div className="mt-12 flex justify-center">
            <Link href="/programs">
              <Button variant="secondary" size="lg" className="px-12 py-7">
                {viewAllProgramsLabel}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Us */}
      {showAboutSection && (
        <section className="relative overflow-hidden bg-background/80 py-20 md:py-28">
          <SectionBackdrop depth="about" arabic arabicTint="neutral" arabicOpacity={0.03} />
          <div className="container relative z-10">
            <div className="grid w-full items-start gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
              <div className="order-1 text-center lg:col-span-6 lg:self-center lg:text-left">
                <h2 className="heading-section">{aboutSectionTitle}</h2>
                {aboutSectionSubtitle && (
                  <p className="heading-section-sub !mx-0 mt-5 max-w-2xl text-center lg:text-left">
                    {aboutSectionSubtitle}
                  </p>
                )}
                {aboutTextFull && (
                  <p className="mt-5 text-base leading-relaxed text-muted-foreground md:mt-6 md:text-lg md:leading-relaxed whitespace-pre-line">
                    {aboutTextFull}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                  <Link href="/about">
                    <Button
                      variant="outline"
                      size="lg"
                      className="rounded-2xl border-secondary/20 px-10 py-7 text-base font-medium hover:bg-muted"
                    >
                      Learn more about us
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button variant="secondary" size="lg" className="rounded-2xl px-10 py-7 text-base font-medium">
                      Contact & location
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="order-2 lg:col-span-6 lg:self-center">
                <EditorialImage
                  variant="feature"
                  src={aboutFeaturedImage}
                  alt="Students and families at Tarbiyah Academy"
                  loading="lazy"
                  wrapperClassName="mx-auto w-full max-w-lg lg:mx-0 lg:max-w-none lg:min-h-[min(440px,44vh)]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Our Teachers - separate section */}
      {showAboutSection && homeTeachers.length > 0 && (
        <section className="section-y relative overflow-hidden bg-background/80">
          <SectionBackdrop depth="teachers" arabic arabicTint="blue" arabicOpacity={0.026} />
            <div className="container relative z-10">
              <div className="mb-14 text-center md:mb-16">
                <h2 className="heading-section">Our Teachers</h2>
              </div>
              <div className="flex flex-wrap justify-center gap-8 overflow-x-auto pb-2 -mx-2 px-2 md:mx-0 md:px-0 scrollbar-thin md:flex-nowrap">
                {homeTeachers.map((t) => {
                  const photoUrl = t.photo?.asset?.url
                    ? urlForSized(t.photo, 280, 280)
                    : null;
                  return (
                    <Card
                      key={t.name}
                      className="min-w-[260px] max-w-[280px] flex-shrink-0 border-border/50 bg-card/90 shadow-sm backdrop-blur-sm"
                    >
                      <CardContent className="flex flex-col items-center gap-4 p-7 text-center">
                        {photoUrl && (
                          <div className="h-24 w-24 overflow-hidden rounded-2xl border border-border/50 shadow-inner ring-2 ring-background">
                            <img src={photoUrl} alt={t.name} loading="lazy" className="h-full w-full object-cover" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-foreground">{t.name}</p>
                          {t.role && <p className="text-xs text-primary mt-0.5">{t.role}</p>}
                          {t.oneLineDescription && <p className="text-sm text-muted-foreground mt-1">{t.oneLineDescription}</p>}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </section>
      )}

      {/* Testimonials — centered editorial, one at a time */}
      {testimonials.length > 0 && (
        <section className="section-y relative overflow-hidden bg-background/80">
          <SectionBackdrop depth="testimonials" arabic arabicTint="red" arabicOpacity={0.027} />
          <div className="container relative z-10">
            <div className="mb-16 text-center md:mb-20">
              <h2 className="heading-section">{testimonialsSectionTitle}</h2>
            </div>

            <TestimonialCarousel testimonials={testimonials} />
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      {whyChooseUsItems.length > 0 ? (
      <section className="section-y relative overflow-hidden bg-background/80">
        <SectionBackdrop depth="why" arabic arabicTint="neutral" arabicOpacity={0.029} />
        <div className="container relative z-10">
          <div className="mb-16 text-center md:mb-20">
            <h2 className="heading-section relative">{whyChooseUsSectionTitle}</h2>
            <p className="heading-section-sub mt-6">{whyChooseUsSectionSubtitle}</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3 lg:gap-12">
            {whyChooseUsItems.map((item) => {
              return (
                <div key={item.title}>
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      ) : null}

      {/* CTA Banner — navy band with seamlessly blended photo */}
      <section className="section-y relative min-h-[280px] overflow-hidden bg-secondary text-secondary-foreground">
        <div className="pointer-events-none absolute inset-0 cta-band__scrim" aria-hidden />
        <DecorativeArabic variant="bandLeft" opacity={0.035} />
        <div className="cta-band__image-wrap">
          <EditorialImage
            variant="band"
            src={ctaBandPhoto}
            alt=""
            loading="lazy"
            wrapperClassName="h-full min-h-[320px]"
          />
        </div>
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl space-y-8 text-center md:space-y-10 lg:mx-0 lg:max-w-xl lg:text-left">
            {footerNote && (
              <p className="max-w-xl text-base leading-relaxed text-secondary-foreground/90">{footerNote}</p>
            )}
            <CtaBandHeading>{ctaTitle}</CtaBandHeading>
            <p className="max-w-2xl text-lg leading-relaxed text-secondary-foreground/85 md:text-xl md:leading-relaxed">
              {ctaSubtitle}
            </p>
            <div className="flex flex-wrap justify-center gap-5 pt-4 lg:justify-start">
              {ctaButtons.map((btn, i) => {
                const to = resolveCtaButtonTarget(btn);
                if (!to) return null;
                return (
                  <CtaLink
                    key={`${to}-${i}`}
                    label={btn.label}
                    to={to}
                    variant={btn.variant ?? "primary"}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

import { ActionLinks, PageSection, SectionTitle } from "@/components/PageSections";
import { PhotoGallery } from "@/components/PhotoGallery";
import { SchoolForms } from "@/components/SchoolForms";
import { cmsPhoto, homePhotos } from "@/lib/photography";
import type { SchoolPage } from "@/lib/school";

type Concept = "courtyard" | "studio" | "yearbook";

export function HomePage({ page, concept }: { page: SchoolPage; concept?: Concept }) {
  const gallery = page.hero?.images?.map(cmsPhoto).filter(Boolean);
  const split = page.heading.indexOf(" ");
  return <main className="home" data-concept={concept}>
    <section className="home-cover">
      <div className="cover-copy">
        {page.hero?.eyebrow && <p className="eyeline ruled">{page.hero.eyebrow}</p>}
        <h1>{split < 0 ? page.heading : <>{page.heading.slice(0, split)}{" "}<em>{page.heading.slice(split + 1)}</em></>}</h1>
        {page.hero?.subtitle && <p className="cover-summary">{page.hero.subtitle}</p>}
        <ActionLinks links={page.hero?.links} />
      </div>
      <PhotoGallery sizes={concept === "courtyard" || concept === "studio" ? "100vw" : undefined} photos={gallery?.length ? gallery : homePhotos} />
    </section>
    {page.sections?.map(section => {
      const feature = section.layout === "cards" && !section.heading;
      const quote = section.layout === "testimonials";
      return <section key={section._key} className={"home-section " + (feature ? "feature-section" : quote ? "quote-section" : section.layout === "cards" ? "values-section" : "welcome-section")}>
        <div className={feature ? "shell" : "shell split-section"}>
          {section.heading && <div className="section-title"><SectionTitle section={section} /></div>}
          <div className="section-content"><PageSection section={section} feature={feature} /></div>
        </div>
      </section>;
    })}
    {!!page.forms?.length && <div className="shell"><SchoolForms forms={page.forms} /></div>}
  </main>;
}

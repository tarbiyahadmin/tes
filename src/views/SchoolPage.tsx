import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { type PortableTextBlock } from "@portabletext/types";
import { ActionLinks, PageSection, SectionTitle } from "@/components/PageSections";
import { PhotoGallery } from "@/components/PhotoGallery";
import { SchoolPhoto } from "@/components/SchoolPhoto";
import { SchoolForms } from "@/components/SchoolForms";
import { cmsPhoto, pagePhotos } from "@/lib/photography";
import { getSchoolSettings, getSchoolPage, type SchoolPage as PageData } from "@/lib/school";
import { HomePage } from "./HomePage";

const blockText = (b: PortableTextBlock) => b.children?.map(c => typeof c.text === "string" ? c.text : "").join("");
type Jump = { id: string; label: string };

export async function SchoolPage({ page }: { page: PageData }) {
  const slug = page.slug.current;
  if (slug === "home") return <HomePage page={page} />;
  const settings = await getSchoolSettings();
  const group = settings.navLinks?.find(link => link.children?.some(child => child.to === "/" + slug));
  const blog = !group && slug !== "blog" ? await getSchoolPage("blog") : null;
  const article = blog?.sections?.some(section => section.headingLink === "/" + slug);
  const gallery = page.hero?.images?.map(cmsPhoto).filter(Boolean) || [];
  const cover = gallery[0] || pagePhotos[slug];
  const sections = page.sections || [];
  const isIndex = slug === "blog";
  const isContact = slug === "contact";
  const isDirectory = slug === "programs";
  const jumps: Jump[] = [];
  for (const section of sections) {
    if (section.heading && section.heading !== page.heading) {
      jumps.push({ id: "section-" + section._key, label: section.heading });
    } else if (sections.length === 1) {
      for (const block of section.body || []) {
        const label = blockText(block);
        if (/^h[2-6]$/.test(block.style || "") && label && label.length < 75 && label !== page.heading) {
          jumps.push({ id: "block-" + block._key, label });
        }
      }
    }
  }
  for (const form of page.forms || []) jumps.push({ id: "form-" + form._key, label: form.title });
  const withRail = !isIndex && !isContact && !isDirectory && jumps.length > 1;
  const crumb = <nav className="breadcrumb" aria-label="Breadcrumb">
    <Link href="/">Home</Link><ChevronRight />
    {article && blog ? <><Link href="/blog">{blog.title}</Link><ChevronRight /></> : group ? <><span>{group.label}</span><ChevronRight /></> : null}
    <span aria-current="page">{page.title}</span>
  </nav>;
  return <main className={"internal" + (article ? " is-article" : "")}>
    <header className={"inner-cover" + (cover ? " with-photo" : "")}>
      <div className="shell inner-cover-layout">
        <div className="inner-cover-copy">{crumb}
          {page.hero?.eyebrow && <p className="eyeline ruled">{page.hero.eyebrow}</p>}
          <h1>{page.heading}</h1>
          {page.hero?.subtitle && <p className="inner-subtitle">{page.hero.subtitle}</p>}
          <ActionLinks links={page.hero?.links} />
        </div>
        {gallery.length > 1 ? <PhotoGallery photos={gallery} sizes="(min-width: 761px) 40vw, 100vw" />
          : cover ? <figure className="inner-photo"><SchoolPhoto photo={cover} sizes="(min-width: 761px) 40vw, 100vw" priority />
            {gallery[0]?.caption && <figcaption>{gallery[0].caption}</figcaption>}</figure> : null}
      </div>
    </header>
    <div className={"shell interior-body " + (isIndex ? "journal" : isContact ? "contact" : isDirectory ? "directory" : withRail ? "with-rail" : "reading")}>
      {withRail && <aside><nav className="contents" aria-label="On this page"><p className="eyeline">On this page</p>
        <ul>{jumps.map(jump => <li key={jump.id}><a href={"#" + jump.id}>{jump.label}</a></li>)}</ul></nav></aside>}
      <div className="interior-sections">{sections.map(section =>
        <section key={section._key} id={"section-" + section._key} className="content-section">
          <SectionTitle section={section} />
          <PageSection section={section} directory={isDirectory} />
        </section>)}
        <SchoolForms forms={page.forms} />
      </div>
    </div>
  </main>;
}

import { ArrowUpRight, Plus } from "lucide-react";
import { SchoolRichText } from "./SchoolRichText";
import { SchoolPhoto } from "./SchoolPhoto";
import { TestimonialCarousel } from "./home/TestimonialCarousel";
import { safeHref, type SchoolSection, type SchoolLink } from "@/lib/school";
import { cmsPhoto, photos } from "@/lib/photography";

export function ActionLinks({ links }: { links?: SchoolLink[] }) {
  const valid = links?.filter(link => safeHref(link.to));
  return valid?.length ? <div className="actions">{valid.map(link =>
    <a className="action-link" key={link._key || link.to} href={link.to}>{link.label}<ArrowUpRight size={17} /></a>)}</div> : null;
}

export function SectionTitle({ section }: { section: SchoolSection }) {
  return section.heading ? <h2>{safeHref(section.headingLink)
    ? <a href={section.headingLink}>{section.heading}</a> : section.heading}</h2> : null;
}

export function PageSection({ section, feature = false, directory = false }: {
  section: SchoolSection; feature?: boolean; directory?: boolean;
}) {
  const picture = cmsPhoto(section.image);
  return <>
    {picture && <div className="section-photo"><SchoolPhoto photo={picture} sizes="(min-width: 840px) 65vw, 100vw" /></div>}
    <SchoolRichText value={section.body} />
    {section.layout === "cards" && (feature ? <div className="features">{section.items?.map((item, i) => {
      const image = cmsPhoto(item.image) || (i < 2 ? [photos.classroom, photos.graduation][i] : undefined);
      return <article className="feature-spread" key={item._key}>
        {image && <div className="feature-photo"><SchoolPhoto photo={image} sizes="(min-width: 761px) 50vw, 100vw" /></div>}
        <div className="feature-text"><h3>{item.title}</h3><SchoolRichText value={item.body} /><ActionLinks links={item.links} /></div>
      </article>;
    })}</div> : <div className={directory ? "program-directory" : "section-items"}>{section.items?.map((item, i) => {
      const image = cmsPhoto(item.image);
      const content = <>{image && <div className="item-photo"><SchoolPhoto photo={image} sizes="(min-width: 840px) 38vw, 100vw" /></div>}
        <SchoolRichText value={item.body} /><ActionLinks links={item.links} /></>;
      const singleLink = item.links?.length === 1 && safeHref(item.links[0].to) && item.links[0].label === item.title;
      if (directory && singleLink && !image && !item.body?.length) {
        return <a className="directory-link" key={item._key} href={item.links![0].to}>{item.title}<ArrowUpRight /></a>;
      }
      return <details className="item-detail" key={item._key} open={i === 0}>
        <summary>{item.title}<Plus size={18} /></summary><div className="item-body">{content}</div>
      </details>;
    })}</div>)}
    {section.layout === "testimonials" && !!section.testimonials?.length && <TestimonialCarousel testimonials={section.testimonials} />}
  </>;
}

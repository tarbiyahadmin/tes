import { ArrowUpRight } from "lucide-react";
import { JotformEmbed } from "./forms/JotformEmbed";
import { getJotformEmbedUrl, isJotformOrigin } from "@/lib/jotform";
import type { SchoolPage } from "@/lib/school";

export function SchoolForms({ forms }: { forms: SchoolPage["forms"] }) {
  return forms?.map(form => {
    const src = form.enabled && isJotformOrigin(form.url) ? getJotformEmbedUrl(form.url) : null;
    return <section id={"form-" + form._key} className="school-form" key={form._key}>
      <h2>{form.title}</h2>{form.statusMessage && <p className="form-status">{form.statusMessage}</p>}
      {src && <><a className="form-direct" href={form.url}>Open form directly <ArrowUpRight size={15} /></a>
        <JotformEmbed src={src} title={form.title} /></>}
    </section>;
  });
}

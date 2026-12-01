import { ArrowUp, Mail, Phone } from "lucide-react";
import { Brand } from "@/components/Brand";
import { SchoolRichText } from "@/components/SchoolRichText";
import { JotformEmbed } from "@/components/forms/JotformEmbed";
import { isJotformOrigin } from "@/lib/jotform";
import type { SchoolSettings } from "@/lib/school";

export default function Footer({ siteSettings: s }: { siteSettings: SchoolSettings }) {
  const form = s.mailingListForm;
  return <footer className="site-footer"><div className="shell">
    <div className="footer-head"><Brand settings={s} /><a href="#top" className="back-top">Back to top <ArrowUp size={15} /></a></div>
    <div className="footer-columns">
      <div className="footer-contact">
        <h2>{s.contactHeading}</h2>
        <address>{s.address && <p>{s.address}</p>}
          {s.phone && <a href={"tel:" + s.phone.replace(/[^\d+]/g, "")}><Phone size={14} />{s.phone}</a>}
          {s.email && <a href={"mailto:" + s.email}><Mail size={14} />{s.email}</a>}
        </address>
      </div>
      {s.footerGroups?.map(group => <nav key={group._key} aria-label={group.title + " footer links"}>
        <h2>{group.title}</h2><ul>{group.links.map(link => <li key={link._key}><a href={link.to}>{link.label}</a></li>)}</ul>
      </nav>)}
    </div>
    {(s.footerTagline || form) && <div className="footer-update">
      {s.footerTagline && <p>{s.footerTagline}</p>}{form?.statusMessage && <p>{form.statusMessage}</p>}
      {form?.enabled && isJotformOrigin(form.url) && <JotformEmbed src={form.url} title={form.title} />}
    </div>}
    <div className="footer-base"><p>{s.copyright}</p><SchoolRichText value={s.footerCredits} /></div>
  </div></footer>;
}

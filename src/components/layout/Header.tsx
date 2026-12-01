"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { Brand } from "@/components/Brand";
import type { SchoolLink, SchoolSettings } from "@/lib/school";

export default function Header({ siteSettings: settings }: { siteSettings: SchoolSettings }) {
  const [mobile, setMobile] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const links = settings.navLinks || [];
  const utility = links.filter(link => !link.children?.length && ["/donate", "/blog", "/contact"].includes(link.to || ""));
  const primary = links.filter(link => !utility.includes(link));
  const tour = links.flatMap(link => link.children || []).find(link => link.to === "/book-school-tour");
  function close() { setMobile(false); setExpanded(null); }

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (header.current && !header.current.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (expanded) {
        header.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"].group-toggle')?.focus();
        setExpanded(null);
      } else if (mobile) {
        close();
        menuButton.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [expanded, mobile]);

  function anchor(link: SchoolLink, className?: string) {
    return link.to ? <Link key={link._key || link.to} href={link.to} className={className} onClick={close}
      aria-current={pathname === link.to ? "page" : undefined}>{link.label}</Link> : null;
  }
  return (
    <header className="site-header" ref={header} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) close();
    }}>
      <div className="utility-bar"><div className="shell utility-inner">
        <div className="utility-contact">
          {settings.phone && <a href={"tel:" + settings.phone.replace(/[^\d+]/g, "")}><Phone size={12} />{settings.phone}</a>}
          {settings.email && <a className="utility-email" href={"mailto:" + settings.email}>{settings.email}</a>}
        </div>
        <nav aria-label="Quick links">{utility.map(link => anchor(link))}</nav>
      </div></div>
      <div className="shell masthead">
        <Brand settings={settings} />
        <button type="button" ref={menuButton} className="menu-toggle" aria-expanded={mobile} aria-controls="site-navigation"
          onClick={() => { setMobile(!mobile); setExpanded(null); }}>{mobile ? "Close" : "Menu"}{mobile ? <X /> : <Menu />}</button>
        <nav id="site-navigation" aria-label="Main navigation" className={"primary-nav" + (mobile ? " is-open" : "")}>
          {primary.map((link, i) => {
            const id = "nav-group-" + i;
            if (!link.children?.length) return anchor(link);
            return <div className="nav-group" key={link._key || id}>
              <button type="button" className="group-toggle" aria-expanded={expanded === id} aria-controls={id}
                onClick={() => setExpanded(expanded === id ? null : id)}>{link.label}<ChevronDown size={13} /></button>
              <div id={id} className="nav-panel" hidden={expanded !== id}>
                {link.to && anchor(link)}{link.children.map(child => anchor(child))}
              </div>
            </div>;
          })}
          {tour && <Link href={tour.to!} className="nav-tour" onClick={close}>{tour.label}<ArrowUpRight size={16} /></Link>}
        </nav>
      </div>
    </header>
  );
}

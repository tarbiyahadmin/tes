import Link from "next/link";
import siteLogo from "@/assets/images/svg/logo-w256.webp";
import { SITE_NAME } from "@/lib/brand";
import type { NavLink as NavLinkFields, SiteSettings } from "@/lib/sanityQueries";
import { FooterNavLink } from "@/components/layout/FooterNavLink";
import { resolveBusinessNap } from "@/lib/nap";

const defaultQuickLinks = [
  { label: "Programs", to: "/programs" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Career & Volunteer", to: "/careers" },
  { label: "Blog", to: "/blog" },
  { label: "Donate", to: "/donate" },
];

const defaultProgramLinks = [
  { label: "Quran", to: "/programs?category=quran-programs" },
  { label: "Islamic Studies", to: "/programs?category=islamic-studies" },
  { label: "Weekend School", to: "/programs?category=weekend-school" },
  { label: "Islamic Camps", to: "/programs?category=camps" },
  { label: "Full-Time", to: "/programs?category=full-time" },
];

interface FooterProps {
  siteSettings?: SiteSettings | null;
}

const Footer = ({ siteSettings }: FooterProps) => {
  const nap = resolveBusinessNap(siteSettings);
  const tagline =
    siteSettings?.footerTagline ??
    "A weekend Islamic school nurturing youth through Qur'an, Arabic, and authentic Islamic studies.";
  const rawQuickLinks = (siteSettings?.footerQuickLinks?.length
    ? siteSettings.footerQuickLinks
    : defaultQuickLinks) as NavLinkFields[];
  const quickLinks = rawQuickLinks;
  const programLinks = (siteSettings?.footerProgramLinks?.length
    ? siteSettings.footerProgramLinks
    : defaultProgramLinks) as NavLinkFields[];
  const socialLinks = siteSettings?.socialLinks ?? [];
  const copyright = siteSettings?.footerCopyright ?? `© ${new Date().getFullYear()} ${SITE_NAME}. All rights reserved.`;
  const copyrightText = copyright.includes("{year}")
    ? copyright.replace("{year}", String(new Date().getFullYear()))
    : copyright;

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <img
              src={siteLogo.src}
              alt={nap.name}
              className="h-12 w-auto"
              width={256}
              height={260}
              loading="lazy"
              decoding="async"
            />
            <p className="text-sm leading-relaxed text-secondary-foreground/70">{tagline}</p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-secondary-foreground/90">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link, index) => (
                <li key={`${link.label}-${link.to}-${index}`}>
                  <FooterNavLink
                    link={link}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-secondary-foreground/90">
              Programs
            </h4>
            <ul className="space-y-2.5">
              {programLinks.map((link, index) => (
                <li key={`${link.label}-${link.to}-${index}`}>
                  <FooterNavLink
                    link={link}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-secondary-foreground/90">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-secondary-foreground/60">
              <li>
                <span className="font-medium text-secondary-foreground/80">{nap.name}</span>
              </li>
              <li>{nap.displayAddress}</li>
              {nap.telephone ? (
                <li>
                  <a href={`tel:${nap.telephone.replace(/[^\d+]/g, "")}`} className="hover:text-secondary-foreground">
                    {nap.telephone}
                  </a>
                </li>
              ) : null}
              <li>
                <a href={`mailto:${nap.email}`} className="hover:text-secondary-foreground">
                  {nap.email}
                </a>
              </li>
              <li>
                <Link href="/contact" className="font-medium text-secondary-foreground/80 underline-offset-4 hover:underline">
                  Contact & location →
                </Link>
              </li>
            </ul>
            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {socialLinks.map((s) => (
                  <a
                    key={s.platform + s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-secondary-foreground/25 px-2.5 py-1 text-xs uppercase tracking-wide text-secondary-foreground/70 transition-colors hover:text-secondary-foreground"
                    aria-label={s.platform}
                  >
                    {s.platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-secondary-foreground/50 md:mt-12">{copyrightText}</p>
      </div>
    </footer>
  );
};

export default Footer;

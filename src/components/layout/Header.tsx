"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import siteLogo from "@/assets/images/svg/logo-w256.webp";
import { SITE_NAME } from "@/lib/brand";
import type { NavLink, SiteSettings } from "@/lib/sanityQueries";
import { ConfigurableNavLink } from "@/components/layout/ConfigurableNavLink";

const defaultNavLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Programs", to: "/programs" },
  { label: "Contact", to: "/contact" },
  { label: "Financial Aid", to: "/financial-aid" },
  { label: "Career & Volunteer", to: "/careers" },
  { label: "Blog", to: "/blog" },
];

interface HeaderProps {
  siteSettings?: SiteSettings | null;
}

const Header = ({ siteSettings }: HeaderProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const navLinks = (siteSettings?.navLinks?.length ? siteSettings.navLinks : defaultNavLinks) as NavLink[];

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-card/95 shadow-sm backdrop-blur-md">
      <div className="container flex h-[4.25rem] items-center justify-between md:h-[5.25rem]">
        <Link href="/" className="flex items-center gap-3">
          <img
            src={siteLogo.src}
            alt={SITE_NAME}
            className="h-11 w-auto md:h-[3.25rem]"
            width={256}
            height={260}
            decoding="async"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-2 flex-wrap justify-end">
          {navLinks.map((link, index) => (
            <ConfigurableNavLink
              key={`${link.label}-${link.to}-${index}`}
              link={link}
              context="header-desktop"
              isActive={pathname === link.to}
            />
          ))}
        </nav>

        <button
          className="lg:hidden rounded-lg p-2.5 hover:bg-muted"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
          <span className="relative block h-4 w-5">
            <span
              className={`absolute left-0 top-0 block h-[2px] w-5 rounded-full bg-foreground transition-all duration-200 ${
                mobileOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[7px] block h-[2px] w-5 rounded-full bg-foreground transition-all duration-200 ${
                mobileOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 top-[14px] block h-[2px] w-5 rounded-full bg-foreground transition-all duration-200 ${
                mobileOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {mobileOpen ? (
        <nav className="border-t border-border/60 bg-card/98 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link, index) => (
              <ConfigurableNavLink
                key={`mobile-${link.label}-${index}`}
                link={link}
                context="header-mobile"
                isActive={pathname === link.to}
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
};

export default Header;

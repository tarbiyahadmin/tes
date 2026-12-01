"use client";

import { usePathname } from "next/navigation";
import { ConfigurableNavLink } from "./ConfigurableNavLink";
import type { NavLink } from "@/lib/sanityQueries";

export function FooterNavLink({ link }: { link: NavLink }) {
  const pathname = usePathname();
  return <ConfigurableNavLink link={link} context="footer" isActive={pathname === link.to} />;
}

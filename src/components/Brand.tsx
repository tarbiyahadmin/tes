import Image from "next/image";
import Link from "next/link";
import emblem from "@/assets/logo.svg";
import type { SchoolSettings } from "@/lib/school";

export function Brand({ settings }: { settings: SchoolSettings }) {
  const words = settings.title.trim().split(/\s+/);
  const src = settings.logo?.asset?.url || emblem;
  return (
    <Link href="/" aria-label={settings.title + " home"} className="brand">
      <Image src={src} width={46} height={42} alt="" unoptimized={!!settings.logo?.asset?.url} />
      <span><strong>{words[0]}</strong>{words.length > 1 && <small>{words.slice(1).join(" ")}</small>}</span>
    </Link>
  );
}

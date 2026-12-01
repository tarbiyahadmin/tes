import Image from "next/image";
import type { Photo } from "@/lib/photography";

export function SchoolPhoto({ photo, sizes, priority = false }: { photo: Photo; sizes: string; priority?: boolean }) {
  return <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority}
    style={{objectFit: "cover", objectPosition: photo.position}} />;
}

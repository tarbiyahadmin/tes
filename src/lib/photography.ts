import type { StaticImageData } from "next/image";
import pupils from "@/assets/images/IMG_7462-3-scaled.webp";
import friends from "@/assets/images/IMG_7533-scaled.webp";
import classroom from "@/assets/images/Online-Application-IMG_7529-scaled.webp";
import graduation from "@/assets/images/graduation.jpg";
import type { SchoolImage } from "./school";
import { urlFor } from "./sanity";

export type Photo = {
  src: StaticImageData | string;
  alt: string;
  caption?: string;
  position?: string;
};

export const photos = {
  campus: { src: pupils, alt: "Three students in burgundy uniforms standing beside a tree on campus.", caption: "On campus", position: "73% 41%" },
  classroom: { src: classroom, alt: "Elementary students raising their hands together in class.", caption: "In the classroom", position: "49% 45%" },
  friends: { src: friends, alt: "Young students smiling as they stand in a row.", caption: "School life", position: "49% 40%" },
  graduation: { src: graduation, alt: "A graduate receiving recognition on stage at a school ceremony.", caption: "Graduation", position: "52% 48%" },
} satisfies Record<string, Photo>;

// A published image always takes precedence over the supplied school photographs.
export function cmsPhoto(image?: SchoolImage): Photo | undefined {
  if (!image?.asset?.url) return;
  const ref = image.asset._ref || image.asset._id;
  const src = ref?.startsWith("image-")
    ? urlFor({ asset: { _ref: ref }, crop: image.crop }).width(1920).fit("max").auto("format").url()
    : image.asset.url;
  const { crop, hotspot } = image;
  const axis = (pos: number, start = 0, end = 0) =>
    Math.min(100, Math.max(0, (100 * (pos - start)) / (1 - start - end)));
  return {
    src, alt: image.alt || "", caption: image.caption,
    position: hotspot ? axis(hotspot.x, crop?.left, crop?.right) + "% " + axis(hotspot.y, crop?.top, crop?.bottom) + "%" : undefined,
  };
}

export const homePhotos: Photo[] = [photos.campus, photos.classroom, photos.friends, photos.graduation];
export const pagePhotos: Record<string, Photo> = {
  overview: photos.campus, curriculum: photos.classroom, preschool: photos.friends,
  "k-prep-program": photos.friends, "online-admission": photos.classroom,
  "book-school-tour": photos.campus, "open-house": photos.campus,
  "principal-message": photos.graduation, programs: photos.classroom,
  "mqi-hifz-program": photos.campus, "preschool-registration": photos.friends,
};

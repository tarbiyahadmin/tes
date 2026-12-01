import { editorialPhotos } from "@/lib/siteAssets";
import { urlForSized } from "@/lib/sanity";

const defaults = editorialPhotos.map((photo) => photo.src);

export function resolveEditorialPhotoUrls(cmsImages?: unknown[] | null): string[] {
  const fromCms = (cmsImages ?? [])
    .map((img) => {
      if (img && typeof img === "object" && "asset" in img && (img as { asset?: unknown }).asset) {
        return urlForSized(img as never, 960, 720, 72, "max");
      }
      return null;
    })
    .filter((u): u is string => !!u);
  const base = fromCms.length >= 2 ? fromCms : defaults;
  return [0, 1, 2, 3].map((i) => base[i] ?? defaults[i]);
}

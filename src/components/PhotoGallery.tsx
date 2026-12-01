"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SchoolPhoto } from "./SchoolPhoto";
import type { Photo } from "@/lib/photography";

export function PhotoGallery({ photos, sizes = "(min-width: 761px) 54vw, 100vw" }: { photos: Photo[]; sizes?: string }) {
  const [selected, setSelected] = useState(0);
  const index = selected % photos.length;
  const photo = photos[index];
  if (!photo) return null;
  const change = (step: number) => setSelected((current) => (current + step + photos.length) % photos.length);
  return (
    <figure className="photo-gallery" aria-label="School photographs">
      <div className="gallery-frame"><SchoolPhoto key={index} photo={photo} sizes={sizes} priority={index === 0} /></div>
      <figcaption>
        <span className="gallery-legend" aria-live="polite" aria-atomic="true">
          {photos.length > 1 && <span className="folio">{String(index + 1).padStart(2, "0")} <i>/</i> {String(photos.length).padStart(2, "0")}</span>}
          {photo.caption && <span>{photo.caption}</span>}
        </span>
        {photos.length > 1 && <span className="gallery-controls">
          <button type="button" onClick={() => change(-1)} aria-label="Previous photograph"><ArrowLeft /></button>
          <button type="button" onClick={() => change(1)} aria-label="Next photograph"><ArrowRight /></button>
        </span>}
      </figcaption>
    </figure>
  );
}

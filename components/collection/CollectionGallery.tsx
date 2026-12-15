"use client";

import { GallerySection } from "@/components/detail/GallerySection";
import { ImageLightbox } from "@/components/detail/ImageLightbox";
import type { Images } from "@/lib/tmdb/detail-types";
import { useCallback, useState } from "react";

/** Koleksiyon galerisi: film detayındaki galeri + lightbox bileşenlerini yeniden kullanır. */
export function CollectionGallery({ images, title }: { images?: Images; title: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <>
      <GallerySection images={images} title={title} onSelect={setSelected} />
      <ImageLightbox filePath={selected} alt={title} onClose={close} />
    </>
  );
}

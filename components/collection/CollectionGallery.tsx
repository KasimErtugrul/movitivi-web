"use client";

import { GallerySection, galleryImagePaths } from "@/components/detail/GallerySection";
import { GalleryLightbox } from "@/components/detail/GalleryLightbox";
import type { Images } from "@/lib/tmdb/detail-types";
import { useCallback, useState } from "react";

/** Koleksiyon galerisi: film detayındaki galeri + lightbox bileşenlerini yeniden kullanır. */
export function CollectionGallery({ images, title }: { images?: Images; title: string }) {
  const [selected, setSelected] = useState<number | null>(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <>
      <GallerySection images={images} title={title} onSelect={setSelected} />
      <GalleryLightbox filePaths={galleryImagePaths(images)} index={selected} alt={title} onNavigate={setSelected} onClose={close} />
    </>
  );
}

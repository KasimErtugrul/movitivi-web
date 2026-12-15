"use client";

import { useCallback, useState } from "react";
import { GallerySection } from "@/components/detail/GallerySection";
import { ImageLightbox } from "@/components/detail/ImageLightbox";
import { TrailerModal } from "@/components/detail/TrailerModal";
import { VideosSection } from "@/components/detail/VideosSection";
import type { Images, VideoResult } from "@/lib/tmdb/detail-types";

interface SeasonMediaProps {
  images?: Images;
  videos?: VideoResult[];
  title: string;
}

/** Sezonun galeri + video bölümleri: modal durumlarını tek yerde tutar. */
export function SeasonMedia({ images, videos, title }: SeasonMediaProps) {
  const [video, setVideo] = useState<{ key: string; name: string } | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const closeVideo = useCallback(() => setVideo(null), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  return (
    <>
      <GallerySection images={images} title={title} onSelect={setLightbox} />
      <VideosSection videos={videos} title={title} onPlay={setVideo} />
      <TrailerModal videoKey={video?.key ?? null} title={video?.name ?? title} onClose={closeVideo} />
      <ImageLightbox filePath={lightbox} alt={title} onClose={closeLightbox} />
    </>
  );
}

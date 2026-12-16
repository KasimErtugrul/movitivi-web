"use client";

import { useCallback, useState } from "react";
import { GallerySection, galleryImagePaths } from "@/components/detail/GallerySection";
import { GalleryLightbox } from "@/components/detail/GalleryLightbox";
import { TrailerModal } from "@/components/detail/TrailerModal";
import { VideosSection } from "@/components/detail/VideosSection";
import type { Images, VideoResult } from "@/lib/tmdb/detail-types";

interface EpisodeMediaProps {
  images?: Images;
  videos?: VideoResult[];
  title: string;
}

/** Bölümün galeri + video bölümleri: modal durumlarını tek yerde tutar. */
export function EpisodeMedia({ images, videos, title }: EpisodeMediaProps) {
  const [video, setVideo] = useState<{ key: string; name: string } | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeVideo = useCallback(() => setVideo(null), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  return (
    <>
      <GallerySection images={images} title={title} onSelect={setLightbox} />
      <VideosSection videos={videos} title={title} onPlay={setVideo} />
      <TrailerModal videoKey={video?.key ?? null} title={video?.name ?? title} onClose={closeVideo} />
      <GalleryLightbox filePaths={galleryImagePaths(images)} index={lightbox} alt={title} onNavigate={setLightbox} onClose={closeLightbox} />
    </>
  );
}

"use client";

import { useCallback, useState } from "react";
import type { MovieDetailModel } from "@/lib/tmdb/detail-types";
import { CastSection } from "./CastSection";
import { CollectionBanner } from "./CollectionBanner";
import { GallerySection, galleryImagePaths } from "./GallerySection";
import { HeroSection } from "./HeroSection";
import { GalleryLightbox } from "./GalleryLightbox";
import { KeywordsSection } from "./KeywordsSection";
import { OverviewSection } from "./OverviewSection";
import { RelatedSection } from "./RelatedSection";
import { TrailerModal } from "./TrailerModal";
import { VideosSection } from "./VideosSection";
import { WatchProvidersSection } from "./WatchProvidersSection";
import { DetailCommunity } from "@/components/community/DetailCommunity";

interface MediaDetailClientProps {
  media: MovieDetailModel;
  mediaType: "movie" | "tv";
}

/**
 * Sadece bir "orkestra şefi": modal durumlarını tutar, bölümleri sıralar.
 * Her bölümün kendi dosyası var; yeni bölüm eklemek için buraya tek satır yeter.
 */
export function MediaDetailClient({ media, mediaType }: MediaDetailClientProps) {
  const [video, setVideo] = useState<{ key: string; name: string } | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeVideo = useCallback(() => setVideo(null), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  const fallback = mediaType === "tv" ? "Başlıksız Dizi" : "Başlıksız Film";
  const title = media.title || media.name || media.original_title || fallback;

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <HeroSection media={media} title={title} onPlayTrailer={setVideo} />

      <div className="animate-fade-up-2 mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <OverviewSection media={media} />
        <WatchProvidersSection providers={media["watch/providers"]} />
        <DetailCommunity tmdbId={media.id} mediaType={mediaType} title={title} />
        {media.belongs_to_collection && (
          <CollectionBanner collection={media.belongs_to_collection} />
        )}
        <CastSection credits={media.credits} />
        <GallerySection images={media.images} title={title} onSelect={setLightbox} />
        <VideosSection videos={media.videos?.results} title={title} onPlay={setVideo} />
        <KeywordsSection keywords={media.keywords?.keywords} />
        <RelatedSection media={media} mediaType={mediaType} />
      </div>

      <TrailerModal videoKey={video?.key ?? null} title={video?.name ?? title} onClose={closeVideo} />
      <GalleryLightbox filePaths={galleryImagePaths(media.images)} index={lightbox} alt={title} onNavigate={setLightbox} onClose={closeLightbox} />
    </main>
  );
}

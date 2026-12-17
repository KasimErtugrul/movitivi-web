"use client";

import { useCallback, useState } from "react";
import type { TvDetailModel } from "@/lib/tmdb/tv-types";
import { CastSection } from "@/components/detail/CastSection";
import { GallerySection, galleryImagePaths } from "@/components/detail/GallerySection";
import { GalleryLightbox } from "@/components/detail/GalleryLightbox";
import { KeywordsSection } from "@/components/detail/KeywordsSection";
import { RelatedSection } from "@/components/detail/RelatedSection";
import { TrailerModal } from "@/components/detail/TrailerModal";
import { VideosSection } from "@/components/detail/VideosSection";
import { WatchProvidersSection } from "@/components/detail/WatchProvidersSection";
import { DetailCommunity } from "@/components/community/DetailCommunity";
import { TvHero } from "./TvHero";
import { TvOverviewSection } from "./TvOverviewSection";
import { TvSeasonsSection } from "./TvSeasonsSection";

interface TvDetailClientProps {
  show: TvDetailModel;
}

/**
 * Dizi detay sayfasının "orkestra şefi": modal durumlarını tutar,
 * bölümleri sıralar. Her bölümün kendi dosyası vardır (bkz. ARCHITECTURE.md).
 */
export function TvDetailClient({ show }: TvDetailClientProps) {
  const [video, setVideo] = useState<{ key: string; name: string } | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeVideo = useCallback(() => setVideo(null), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  const title = show.name || show.original_name || "Başlıksız Dizi";

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <TvHero show={show} title={title} onPlayTrailer={setVideo} />

      <div className="animate-fade-up-2 mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <TvOverviewSection show={show} />
        <WatchProvidersSection providers={show["watch/providers"]} />
        <DetailCommunity tmdbId={show.id} mediaType="tv" title={title} />
        <TvSeasonsSection seasons={show.seasons} showId={show.id} />
        <CastSection credits={show.credits} />
        <GallerySection images={show.images} title={title} onSelect={setLightbox} />
        <VideosSection videos={show.videos?.results} title={title} onPlay={setVideo} />
        <KeywordsSection keywords={show.keywords?.results} />
        <RelatedSection
          media={{
            recommendations: show.recommendations,
            similar: show.similar,
          }}
          mediaType="tv"
        />
      </div>

      <TrailerModal
        videoKey={video?.key ?? null}
        title={video?.name ?? title}
        onClose={closeVideo}
      />
      <GalleryLightbox filePaths={galleryImagePaths(show.images)} index={lightbox} alt={title} onNavigate={setLightbox} onClose={closeLightbox} />
    </main>
  );
}

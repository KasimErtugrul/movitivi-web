"use client";

import Image from "next/image";
import { useState } from "react";
import { PillTabs } from "@/components/ui/PillTabs";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { ImageAsset, Images } from "@/lib/tmdb/detail-types";

type GalleryTab = "backdrops" | "posters";

const LIMIT = 12;

interface GallerySectionProps {
  images?: Images;
  title: string;
  /** Tıklanan resmin birleşik albümdeki (sahneler + afişler) indeksi. */
  onSelect: (index: number) => void;
}

interface GalleryGridProps {
  tab: GalleryTab;
  items: ImageAsset[];
  title: string;
  /** Bu sekmedeki ilk resmin birleşik albümdeki başlangıç indeksi. */
  indexOffset: number;
  onSelect: (index: number) => void;
}

function GalleryGrid({ tab, items, title, indexOffset, onSelect }: GalleryGridProps) {
  const isBackdrop = tab === "backdrops";
  const itemClass = isBackdrop ? "w-[300px] sm:w-[420px]" : "w-36 sm:w-44";

  return (
    <ScrollRow itemClassName={itemClass}>
      {items.map((img, idx) => {
        const thumb = getTmdbImageUrl(img.file_path, isBackdrop ? "w780" : "w500");
        if (!thumb) return null;
        return (
          <button
            key={`${img.file_path}-${idx}`}
            type="button"
            onClick={() => onSelect(indexOffset + idx)}
            className={`group relative w-full cursor-zoom-in overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 ${
              isBackdrop ? "aspect-video" : "aspect-[2/3]"
            }`}
          >
            <Image
              src={thumb}
              alt={`${title} ${isBackdrop ? "sahne" : "afiş"} ${idx + 1}`}
              fill
              sizes={isBackdrop ? "(max-width: 768px) 100vw, 33vw" : "(max-width: 640px) 50vw, 20vw"}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="text-xs font-medium text-white">
                {isBackdrop ? "Tam Ekran Gör ⤢" : "Büyüt ⤢"}
              </span>
              {isBackdrop && img.width && img.height && (
                <span className="rounded bg-black/60 px-2 py-0.5 text-[10px] text-zinc-300">
                  {img.width}×{img.height}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </ScrollRow>
  );
}

/** Sahneler + afişler: lightbox'ta gezilecek birleşik albüm (sıra: önce sahneler). */
export function galleryImagePaths(images?: Images): string[] {
  const all = [...(images?.backdrops ?? []), ...(images?.posters ?? [])];
  return all.flatMap((img) => (img.file_path ? [img.file_path] : [])).slice(0, LIMIT * 2);
}

export function GallerySection({ images, title, onSelect }: GallerySectionProps) {
  const [tab, setTab] = useState<GalleryTab>("backdrops");
  const backdrops = (images?.backdrops ?? []).slice(0, LIMIT);
  const posters = (images?.posters ?? []).slice(0, LIMIT);

  if (backdrops.length === 0 && posters.length === 0) return null;

  return (
    <section className="space-y-5">
      <SectionHeading
        eyebrow="Yüksek Çözünürlüklü Medya"
        title="Galeri & Afişler"
        aside={
          <PillTabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "backdrops", label: `Sahneler (${backdrops.length})` },
              { id: "posters", label: `Afişler (${posters.length})` },
            ]}
          />
        }
      />
      <GalleryGrid
        tab={tab}
        items={tab === "backdrops" ? backdrops : posters}
        title={title}
        indexOffset={tab === "backdrops" ? 0 : backdrops.length}
        onSelect={onSelect}
      />
    </section>
  );
}

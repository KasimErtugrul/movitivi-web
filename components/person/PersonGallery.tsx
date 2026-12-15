"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageLightbox } from "@/components/detail/ImageLightbox";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { ImageAsset } from "@/lib/tmdb/detail-types";

const LIMIT = 12;

/** Kişinin profil fotoğrafları: yatay şerit + tam ekran büyütme. */
export function PersonGallery({ profiles, name }: { profiles?: ImageAsset[]; name: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const items = (profiles ?? []).slice(0, LIMIT);
  if (items.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-5">
      <h2 className="text-xl font-black text-white">Fotoğraflar</h2>
      <ScrollRow itemClassName="w-32 sm:w-40">
        {items.map((img, idx) => {
          const thumb = getTmdbImageUrl(img.file_path, "w500");
          if (!thumb) return null;
          return (
            <button
              key={`${img.file_path}-${idx}`}
              type="button"
              onClick={() => setSelected(img.file_path)}
              className="group relative aspect-[2/3] w-full cursor-zoom-in overflow-hidden rounded-2xl border border-white/10 bg-zinc-900"
            >
              <Image
                src={thumb}
                alt={`${name} fotoğraf ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 40vw, 160px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="text-xs font-medium text-white">Büyüt ⤢</span>
              </div>
            </button>
          );
        })}
      </ScrollRow>
      <ImageLightbox filePath={selected} alt={name} onClose={() => setSelected(null)} />
    </section>
  );
}

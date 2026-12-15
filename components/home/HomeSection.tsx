"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { PosterCard } from "@/components/ui/PosterCard";
import { formatDateTr, yearOf } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MediaItem } from "@/lib/tmdb/types";
import type { HomeSectionDef } from "@/lib/home-list-types";
import { fetchHomeList } from "@/app/home-list-action";

const CARD_CLASS = "w-40 sm:w-44";
const TV_BADGE = { label: "Dizi", className: "bg-sky-500/90 text-white" };
const UPCOMING_BADGE = { label: "Yakında", className: "bg-emerald-500 text-white" };

// Sekme değişimlerinde tekrar fetch olmaması için oturum içi önbellek.
const listCache = new Map<string, MediaItem[]>();

function SkeletonRow() {
  return (
    <div className="no-scrollbar -mx-1 flex gap-4 overflow-hidden px-1 py-2">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={`shrink-0 ${CARD_CLASS}`}>
          <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-white/5" />
          <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-white/5" />
        </div>
      ))}
    </div>
  );
}

function cardMeta(item: MediaItem, def: HomeSectionDef) {
  const dateStr = item.release_date || item.first_air_date || "";
  if (def.upcoming) {
    return {
      year: formatDateTr(dateStr) ?? "Tarih belirsiz",
      href: `/movie/${item.id}`,
      badge: UPCOMING_BADGE,
      rating: undefined,
    };
  }
  return {
    year: yearOf(dateStr),
    href: `/${def.mediaType}/${item.id}`,
    badge: def.mediaType === "tv" ? TV_BADGE : undefined,
    rating: item.vote_average,
  };
}

/**
 * Tek ana sayfa şeridi: görünüme yaklaşınca (900px erken tetikleme)
 * fetchHomeList server action'ı ile verisini çeker; öncesinde iskelet gösterir.
 */
export function HomeSection({ def }: { def: HomeSectionDef }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(
    listCache.get(def.id) ?? null
  );
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await fetchHomeList(def.id, 1);
      if (!result.ok) {
        throw new Error(result.error || "Liste isteği başarısız.");
      }
      const results = result.data?.results ?? [];
      listCache.set(def.id, results);
      setItems(results);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Şerit yüklenirken hata oluştu."
      );
    }
  }, [def.id]);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element || items !== null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: "900px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [items, load]);

  if (items !== null && items.length === 0) return null;

  return (
    <section ref={wrapperRef} className="space-y-5">
      <SectionHeading
        eyebrow={def.eyebrow}
        title={def.title}
        aside={
          items !== null && items.length > 0 ? (
            <Link
              href={`/liste/${def.id}`}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/60 hover:text-amber-300"
            >
              Tümünü gör →
            </Link>
          ) : undefined
        }
      />
      {items === null ? (
        error ? (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
            <span className="text-rose-300">{error}</span>
            <button
              type="button"
              onClick={() => {
                setError(null);
                void load();
              }}
              className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/60 hover:text-amber-300"
            >
              Yeniden dene
            </button>
          </div>
        ) : (
          <SkeletonRow />
        )
      ) : (
        <ScrollRow itemClassName={CARD_CLASS}>
          {items.slice(0, 20).map((item) => {
            const meta = cardMeta(item, def);
            return (
              <PosterCard
                key={item.id}
                href={meta.href}
                title={item.title || item.name || "Başlıksız"}
                year={meta.year}
                rating={meta.rating}
                posterUrl={getTmdbImageUrl(item.poster_path, "w500")}
                badge={meta.badge}
              />
            );
          })}
        </ScrollRow>
      )}
    </section>
  );
}

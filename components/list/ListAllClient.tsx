"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PosterCard } from "@/components/ui/PosterCard";
import { formatDateTr, yearOf } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MediaItem } from "@/lib/tmdb/types";
import type { HomeListPage, HomeSectionDef } from "@/lib/home-list-types";
import { readListCache, readListScroll, writeListCache, writeListScroll } from "./list-cache";
import { ListMessages } from "./ListMessages";

const TV_BADGE = { label: "Dizi", className: "bg-sky-500/90 text-white" };
const UPCOMING_BADGE = { label: "Yakında", className: "bg-emerald-500 text-white" };
/** TMDB discover/trending uç noktalarının sayfa sınırı. */
const MAX_PAGES = 500;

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

/** Sayfalar arası tekrar eden öğeleri ayıklar (TMDB zaman zaman mükerrer döner). */
function dedupe(results: MediaItem[], seen: Set<number>): MediaItem[] {
  const fresh: MediaItem[] = [];
  for (const item of results) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    fresh.push(item);
  }
  return fresh;
}

/** Poster ızgarası. */
function ListGrid({ def, items }: { def: HomeSectionDef; items: MediaItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {items.map((item) => {
        const meta = cardMeta(item, def);
        return (
          <PosterCard
            key={`${def.id}-${item.id}`}
            href={meta.href}
            title={item.title || item.name || "Başlıksız"}
            year={meta.year}
            rating={meta.rating}
            posterUrl={getTmdbImageUrl(item.poster_path, "w500")}
            badge={meta.badge}
          />
        );
      })}
    </div>
  );
}

/**
 * "Tümünü gör" sayfasının sonsuz kaydırma durumu: sayfa sayfa çeker,
 * bekçi öğesi görünüme yaklaşınca (800px erken tetikleme) sonraki sayfayı ister.
 *
 * Film detayına gidip geri dönünce bileşen yeniden mount edilir ve state
 * sıfırlanır; yüklenmiş sayfaların kaybolmaması için durum oturum
 * önbelleğine (sessionStorage) yazılır ve geri dönüşte anında geri yüklenir.
 */

function useInfiniteHomeList(def: HomeSectionDef, initial: HomeListPage | null) {
  const [items, setItems] = useState<MediaItem[]>(initial?.results ?? []);
  const [page, setPage] = useState(initial?.page ?? 0);
  const [totalPages, setTotalPages] = useState(initial?.totalPages ?? 0);
  const [totalResults, setTotalResults] = useState(initial?.totalResults ?? 0);
  const [loading, setLoading] = useState(false);
  // Sunucudaki ilk yükleme düştüyse kullanıcıya "yeniden dene" gösterilir.
  const [error, setError] = useState<string | null>(
    initial === null ? "İlk sayfa yüklenemedi." : null
  );

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const seenIds = useRef<Set<number>>(
    new Set((initial?.results ?? []).map((item) => item.id))
  );
  // Önbellek yazımı ve yarış durumu koruması için güncel kopyalar.
  const itemsRef = useRef(items);
  const pageRef = useRef(page);
  useEffect(() => {
    itemsRef.current = items;
    pageRef.current = page;
  }, [items, page]);

  const loadPage = useCallback(
    async (nextPage: number, replace = false) => {
      if (loadingRef.current) return;
      // Geri yükleme ile eski bir sayfa isteği çakışırsa sayfa numarası
      // gerilemesin (örn. 8. sayfadayken 2 yeniden istenmesin).
      if (!replace && nextPage <= pageRef.current) return;
      loadingRef.current = true;
      try {
        const response = await fetch(
          `/home-list?list=${encodeURIComponent(def.id)}&page=${nextPage}`
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Liste isteği başarısız.");
        }

        const fresh = dedupe((data.results ?? []) as MediaItem[], seenIds.current);
        const merged = replace ? fresh : [...itemsRef.current, ...fresh];
        setItems(merged);
        const loadedPage = data.page ?? nextPage;
        const loadedTotalPages = data.totalPages ?? 0;
        const loadedTotalResults = data.totalResults ?? 0;
        setPage((prev) => (replace ? loadedPage : Math.max(prev, loadedPage)));
        setTotalPages(loadedTotalPages);
        setTotalResults(loadedTotalResults);
        // Geri dönüşte kaldığı yerden devam edebilmesi için durumu sakla.
        writeListCache(def.id, {
          items: merged,
          page: loadedPage,
          totalPages: loadedTotalPages,
          totalResults: loadedTotalResults,
        });
        setError(null);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Liste yüklenirken hata oluştu."
        );
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [def.id]
  );

  const hasMore =
    totalPages > 0 &&
    page < Math.min(totalPages, MAX_PAGES) &&
    error === null;

  // Kaydırma konumunu takip et: geri dönüşte aynı yere dönülebilsin.
  useEffect(() => {
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        writeListScroll(def.id, Math.round(window.scrollY));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [def.id]);

  // Geri dönüşte önbellekten geri yükle. Mount sonrası bir kare bekletilerek
  // yapılır: hem SSR uyumu bozulmaz hem de ilk render etkilenmez.
  useEffect(() => {
    const cached = readListCache(def.id);
    if (!cached) return;
    const serverCount = initial?.results.length ?? 0;
    if (cached.items.length <= serverCount && cached.page <= (initial?.page ?? 0)) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      seenIds.current = new Set(cached.items.map((item) => item.id));
      itemsRef.current = cached.items;
      pageRef.current = cached.page;
      setItems(cached.items);
      setPage(cached.page);
      setTotalPages(cached.totalPages);
      setTotalResults(cached.totalResults);
      setError(null);
      const savedScroll = readListScroll(def.id);
      if (savedScroll > 0) {
        // İçerik büyüdükten sonra konumu yeniden ayarla; Next.js'in kendi
        // geri dönüş kaydırması kısa içerikte erken kalır.
        requestAnimationFrame(() => window.scrollTo(0, savedScroll));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [def.id, initial]);

  useEffect(() => {
    const element = sentinelRef.current;
    if (!element || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void loadPage(page + 1);
        }
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, loading, page, loadPage]);

  return { items, page, totalResults, loading, error, hasMore, loadPage, sentinelRef };
}

interface ListAllClientProps {
  def: HomeSectionDef;
  /** Sunucuda çekilen 1. sayfa; sunucu isteği düşerse null gelir. */
  initial: HomeListPage | null;
}

/** "Tümünü gör" sayfasının içerik ızgarası + sonsuz kaydırma. */
export function ListAllClient({ def, initial }: ListAllClientProps) {
  const { items, page, totalResults, loading, error, hasMore, loadPage, sentinelRef } =
    useInfiniteHomeList(def, initial);

  const retry = () => {
    void loadPage(items.length === 0 ? 1 : page + 1, items.length === 0);
  };

  return (
    <div className="space-y-8">
      {totalResults > 0 && (
        <p className="text-xs text-zinc-500">
          {totalResults.toLocaleString("tr-TR")} içerik — aşağı kaydırdıkça
          devamı yüklenir
        </p>
      )}

      {items.length === 0 && error === null ? (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center text-sm text-zinc-400">
          Bu listede gösterilecek içerik bulunamadı.
        </p>
      ) : (
        <ListGrid def={def} items={items} />
      )}

      <ListMessages
        loading={loading}
        error={error}
        hasMore={hasMore}
        hasItems={items.length > 0}
        onRetry={retry}
      />

      {hasMore && <div ref={sentinelRef} aria-hidden className="h-px" />}
    </div>
  );
}

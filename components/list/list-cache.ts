// "Tümünü gör" sayfasının oturum önbelleği: geri dönüşte yüklenmiş sayfalar
// ve kaydırma konumu kaybolmasın diye sessionStorage'a yazılır.
import type { MediaItem } from "@/lib/tmdb/types";

/** Oturum önbelleği 30 dakika sonra geçersiz sayılır. */
const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_PREFIX = "movitivi-liste-";
const SCROLL_PREFIX = "movitivi-liste-kaydirma-";

export interface ListCacheState {
  items: MediaItem[];
  page: number;
  totalPages: number;
  totalResults: number;
  savedAt: number;
}

export function readListCache(id: string): ListCacheState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_PREFIX + id);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ListCacheState;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    if (!Array.isArray(parsed.items) || parsed.items.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeListCache(
  id: string,
  state: Omit<ListCacheState, "savedAt">
): void {
  try {
    window.sessionStorage.setItem(
      CACHE_PREFIX + id,
      JSON.stringify({ ...state, savedAt: Date.now() })
    );
  } catch {
    // Kota dolması vb. durumlar önemsiz: önbellek opsiyonel.
  }
}

/** Kullanıcının sayfadaki dikey konumunu saklar (rAF ile sıklaştırılır). */
export function writeListScroll(id: string, scrollY: number): void {
  try {
    window.sessionStorage.setItem(SCROLL_PREFIX + id, String(scrollY));
  } catch {
    // Kota hataları önemsiz.
  }
}

export function readListScroll(id: string): number {
  if (typeof window === "undefined") return 0;
  return Number(window.sessionStorage.getItem(SCROLL_PREFIX + id) ?? 0) || 0;
}

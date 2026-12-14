import { buildSearchUrl } from "@/lib/search-url";
import type { MultiSearchResponse, SearchType } from "@/lib/tmdb/types";

export async function fetchSearch(
  query: string,
  type: SearchType,
  page: number,
  signal: AbortSignal
): Promise<MultiSearchResponse> {
  const params = new URLSearchParams({ q: query, type, page: String(page) });
  const res = await fetch(`/api/search?${params.toString()}`, { signal });

  // Sunucu JSON dışı bir şey döndürürse (ör. 404 HTML) anlamlı hata verelim.
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.error || `Arama isteği başarısız oldu (${res.status}).`);
  }
  return json as MultiSearchResponse;
}

/**
 * URL'i günceller ama Next.js'in sunucu bileşenini yeniden çalıştırmasını
 * tetiklemez (router.replace her tuş vuruşunda gereksiz bir TMDB isteği yapıyordu).
 */
export function syncUrl(query: string, type: SearchType, page: number): void {
  window.history.replaceState(null, "", buildSearchUrl(query, type, page));
}

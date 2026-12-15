import { fetchTmdb } from "./client";
import type { MediaItem, TmdbListResponse } from "./types";

/**
 * /discover/movie ve /discover/tv uç noktaları üzerinden kombinasyonlu liste çeker.
 * Parametre kuralı: virgül (,) VE, dikey çizgi (|) VEYA anlamına gelir.
 * Tam yanıtı (page, total_pages dâhil) döner; "tümünü gör" sayfalaması buna dayanır.
 */
export async function fetchDiscoverList(
  mediaType: "movie" | "tv",
  params: Record<string, string>,
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  const query = new URLSearchParams({
    ...params,
    page: String(page),
    include_adult: "false",
  });

  const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
    `/discover/${mediaType}?${query.toString()}`
  );

  return {
    ...data,
    results: data.results.map((item) => ({ ...item, media_type: mediaType })),
  };
}

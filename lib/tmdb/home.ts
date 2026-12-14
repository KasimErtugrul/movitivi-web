import { fetchTmdb } from "./client";
import type { MediaItem, TmdbListResponse } from "./types";

export async function getTrendingAll(
  timeWindow: "day" | "week" = "week"
): Promise<MediaItem[]> {
  const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
    `/trending/all/${timeWindow}`
  );
  return data.results.filter(
    (item) => item.media_type === "movie" || item.media_type === "tv"
  );
}

export async function getPopularMovies(): Promise<MediaItem[]> {
  const data = await fetchTmdb<TmdbListResponse<MediaItem>>("/movie/popular");
  return data.results.map((item) => ({ ...item, media_type: "movie" }));
}

export async function getPopularTv(): Promise<MediaItem[]> {
  const data = await fetchTmdb<TmdbListResponse<MediaItem>>("/tv/popular");
  return data.results.map((item) => ({ ...item, media_type: "tv" }));
}

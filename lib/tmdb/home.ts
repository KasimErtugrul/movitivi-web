import { fetchTmdb } from "./client";
import type { MediaItem, TmdbListResponse } from "./types";

// Ana sayfa listeleri: Türkiye bölgesi, Türkçe içerik.
// Tek liste düşse bile sayfanın gerisi yaşamaya devam etsin.
async function fetchMovieList(path: string): Promise<MediaItem[]> {
  try {
    const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
      `${path}?region=tr`
    );
    return data.results.map((item) => ({
      ...item,
      media_type: "movie" as const,
    }));
  } catch {
    return [];
  }
}

/** Vizyondaki filmler (TR). */
export async function getNowPlayingMovies(): Promise<MediaItem[]> {
  return fetchMovieList("/movie/now_playing");
}

/** Popüler filmler (TR). */
export async function getPopularMovies(): Promise<MediaItem[]> {
  return fetchMovieList("/movie/popular");
}

/** En yüksek puanlı filmler (TR). */
export async function getTopRatedMovies(): Promise<MediaItem[]> {
  return fetchMovieList("/movie/top_rated");
}

/** Yakında vizyona girecek filmler (TR). */
export async function getUpcomingMovies(): Promise<MediaItem[]> {
  return fetchMovieList("/movie/upcoming");
}

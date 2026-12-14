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

// Dizi listeleri: dil Türkçe, bölge parametresi yok (TMDB tv uç noktası bölgeleri desteklemez).
async function fetchTvList(path: string): Promise<MediaItem[]> {
  try {
    const data = await fetchTmdb<TmdbListResponse<MediaItem>>(path);
    return data.results.map((item) => ({
      ...item,
      media_type: "tv" as const,
    }));
  } catch {
    return [];
  }
}

/** Bugün yayında olan diziler. */
export async function getAiringTodayTv(): Promise<MediaItem[]> {
  return fetchTvList("/tv/airing_today");
}

/** Popüler diziler. */
export async function getPopularTv(): Promise<MediaItem[]> {
  return fetchTvList("/tv/popular");
}

/** En yüksek puanlı diziler. */
export async function getTopRatedTv(): Promise<MediaItem[]> {
  return fetchTvList("/tv/top_rated");
}

/** Şu anda yayında olan diziler. */
export async function getOnTheAirTv(): Promise<MediaItem[]> {
  return fetchTvList("/tv/on_the_air");
}

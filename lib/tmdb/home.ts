import { fetchTmdb } from "./client";
import type { MediaItem, TmdbListResponse } from "./types";

// Ana sayfa listeleri: Türkiye bölgesi, Türkçe içerik.
// Tek liste düşse bile sayfanın gerisi yaşamaya devam etsin.
// "Tümünü gör" sayfası bu uç noktaları sayfa sayfa (pagination) da çağırır.
const EMPTY_PAGE: (page: number) => TmdbListResponse<MediaItem> = (page) => ({
  page,
  results: [],
  total_pages: 0,
  total_results: 0,
});

async function fetchMovieList(
  path: string,
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  try {
    const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
      `${path}?region=tr&page=${page}`
    );
    return {
      ...data,
      results: data.results.map((item) => ({
        ...item,
        media_type: "movie" as const,
      })),
    };
  } catch {
    return EMPTY_PAGE(page);
  }
}

/** Vizyondaki filmler (TR). */
export async function getNowPlayingMovies(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchMovieList("/movie/now_playing", page);
}

/** Popüler filmler (TR). */
export async function getPopularMovies(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchMovieList("/movie/popular", page);
}

/** En yüksek puanlı filmler (TR). */
export async function getTopRatedMovies(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchMovieList("/movie/top_rated", page);
}

/** Yakında vizyona girecek filmler (TR). */
export async function getUpcomingMovies(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchMovieList("/movie/upcoming", page);
}

// Dizi listeleri: dil Türkçe, bölge parametresi yok (TMDB tv uç noktası bölgeleri desteklemez).
async function fetchTvList(
  path: string,
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  try {
    const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
      `${path}?page=${page}`
    );
    return {
      ...data,
      results: data.results.map((item) => ({
        ...item,
        media_type: "tv" as const,
      })),
    };
  } catch {
    return EMPTY_PAGE(page);
  }
}

/** Bugün yayında olan diziler. */
export async function getAiringTodayTv(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchTvList("/tv/airing_today", page);
}

/** Popüler diziler. */
export async function getPopularTv(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchTvList("/tv/popular", page);
}

/** En yüksek puanlı diziler. */
export async function getTopRatedTv(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchTvList("/tv/top_rated", page);
}

/** Şu anda yayında olan diziler. */
export async function getOnTheAirTv(
  page = 1
): Promise<TmdbListResponse<MediaItem>> {
  return fetchTvList("/tv/on_the_air", page);
}

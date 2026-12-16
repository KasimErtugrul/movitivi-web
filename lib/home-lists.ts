// Ana sayfa şerit kaydı: id → liste tanımı çözümleme + veri çekme.
// Yalnızca sunucu tarafı (API rotası ve sayfa) kullanır.
import { fetchDiscoverList } from "./tmdb/discover";
import {
  getAiringTodayTv,
  getNowPlayingMovies,
  getOnTheAirTv,
  getPopularMovies,
  getPopularTv,
  getTopRatedMovies,
  getTopRatedTv,
  getUpcomingMovies,
} from "./tmdb/home";
import type { MediaItem, TmdbListResponse } from "./tmdb/types";
import type {
  HomeListDef,
  HomeListPage,
  HomeListPreset,
  HomeSectionDef,
} from "./home-list-types";
import { tabsOf } from "./home-list-types";
import { MOVIE_HOME_LISTS } from "./home-lists-movie";
import { TV_HOME_LISTS } from "./home-lists-tv";

export const HOME_LISTS: HomeListDef[] = [...MOVIE_HOME_LISTS, ...TV_HOME_LISTS];

/** /liste/keyword-<etiketId>-movie|tv biçimindeki dinamik etiket listeleri. */
const KEYWORD_LIST_RE = /^keyword-(\d+)-(movie|tv)$/;

/** Etiket listesi id'sini ayrıştırır; desen uymazsa null döner. */
export function parseKeywordListId(
  id: string
): { keywordId: string; mediaType: "movie" | "tv" } | null {
  const match = KEYWORD_LIST_RE.exec(id);
  if (!match) return null;
  return { keywordId: match[1], mediaType: match[2] as "movie" | "tv" };
}

/** /liste/company-<şirketId>-movie|tv biçimindeki dinamik şirket listeleri. */
const COMPANY_LIST_RE = /^company-(\d+)-(movie|tv)$/;

/** Şirket listesi id'sini ayrıştırır; desen uymazsa null döner. */
export function parseCompanyListId(
  id: string
): { companyId: string; mediaType: "movie" | "tv" } | null {
  const match = COMPANY_LIST_RE.exec(id);
  if (!match) return null;
  return { companyId: match[1], mediaType: match[2] as "movie" | "tv" };
}

export function getHomeListDef(id: string): HomeListDef | undefined {
  const staticDef = HOME_LISTS.find((def) => def.id === id);
  if (staticDef) return staticDef;

  // Etiket sayfalarındaki şeritler: id'den dinamik discover listesi türetilir.
  const keyword = parseKeywordListId(id);
  if (keyword) {
    return {
      id,
      tab: keyword.mediaType === "tv" ? "tv" : "movie",
      eyebrow: "Etiket",
      title:
        keyword.mediaType === "tv" ? "Etiketli Diziler" : "Etiketli Filmler",
      mediaType: keyword.mediaType,
      params: {
        with_keywords: keyword.keywordId,
        include_adult: "false",
        sort_by: "popularity.desc",
      },
    };
  }

  // Arama sayfasından gelen şirket şeritleri: aynı desenle with_companies.
  const company = parseCompanyListId(id);
  if (!company) return undefined;
  return {
    id,
    tab: company.mediaType === "tv" ? "tv" : "movie",
    eyebrow: "Yapım Şirketi",
    title: "Şirket Yapımları",
    mediaType: company.mediaType,
    params: {
      with_companies: company.companyId,
      include_adult: "false",
      sort_by: "popularity.desc",
    },
  };
}

/** İstemciye taşınan sade şerit tanımları (fonksiyon içermez). */
export function homeSectionDefs(): HomeSectionDef[] {
  return HOME_LISTS.map((def) => ({
    id: def.id,
    eyebrow: def.eyebrow,
    title: def.title,
    mediaType: def.mediaType,
    tabs: tabsOf(def),
    upcoming: def.upcoming,
  }));
}

const PRESET_FETCHERS: Record<
  HomeListPreset,
  (page: number) => Promise<TmdbListResponse<MediaItem>>
> = {
  now_playing: getNowPlayingMovies,
  popular_movies: getPopularMovies,
  top_rated_movies: getTopRatedMovies,
  upcoming_movies: getUpcomingMovies,
  airing_today_tv: getAiringTodayTv,
  popular_tv: getPopularTv,
  top_rated_tv: getTopRatedTv,
  on_the_air_tv: getOnTheAirTv,
};

/**
 * Kayıttaki listeyi çeker: preset trending uç noktası ya da discover kombinasyonu.
 * Discover hataları yukarı fırlatılır; istemci şeritte "yeniden dene" görünür.
 * Sayfa bilgisiyle döner; "tümünü gör" sayfası sonsuz kaydırmada bunu kullanır.
 */
export async function getHomeListItems(
  id: string,
  page = 1
): Promise<HomeListPage> {
  const def = getHomeListDef(id);
  if (!def) throw new Error(`Bilinmeyen ana sayfa listesi: ${id}`);

  const data: TmdbListResponse<MediaItem> = def.preset
    ? await PRESET_FETCHERS[def.preset](page)
    : def.params
      ? await fetchDiscoverList(def.mediaType, def.params, page)
      : { page, results: [], total_pages: 0, total_results: 0 };

  return {
    results: data.results,
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
}

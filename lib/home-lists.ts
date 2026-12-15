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
import type {
  HomeListDef,
  HomeListPreset,
  HomeSectionDef,
} from "./home-list-types";
import { MOVIE_HOME_LISTS } from "./home-lists-movie";
import { TV_HOME_LISTS } from "./home-lists-tv";
import { TURKISH_HOME_LISTS } from "./home-lists-turkish";
import { EXTRA_HOME_LISTS } from "./home-lists-extra";

// Sıra sekmelerdeki şerit sırasını belirler: Türkçe listeler en başta.
export const HOME_LISTS: HomeListDef[] = [
  ...TURKISH_HOME_LISTS,
  ...MOVIE_HOME_LISTS,
  ...TV_HOME_LISTS,
  ...EXTRA_HOME_LISTS,
];

export function getHomeListDef(id: string): HomeListDef | undefined {
  return HOME_LISTS.find((def) => def.id === id);
}

/** İstemciye taşınan sade şerit tanımları (fonksiyon içermez). */
export function homeSectionDefs(): HomeSectionDef[] {
  return HOME_LISTS.map(({ id, tabs, eyebrow, title, mediaType, upcoming }) => ({
    id,
    tabs,
    eyebrow,
    title,
    mediaType,
    upcoming,
  }));
}

const PRESET_FETCHERS: Record<
  HomeListPreset,
  () => Promise<import("./tmdb/types").MediaItem[]>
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
 */
export async function getHomeListItems(
  id: string,
  page: number
): Promise<import("./tmdb/types").MediaItem[]> {
  const def = getHomeListDef(id);
  if (!def) throw new Error(`Bilinmeyen ana sayfa listesi: ${id}`);

  if (def.preset) return PRESET_FETCHERS[def.preset]();

  if (!def.params) return [];
  return fetchDiscoverList(def.mediaType, def.params, page);
}

// Dizi detay sayfasına özel, TMDB'nin /tv/{id} yanıtının doğal (native) tipi.
// Film detayıyla ortak alanlar `./detail-types`'tan tekrar kullanılır.
import type {
  Credits,
  ExternalIds,
  Genre,
  Images,
  KeywordItem,
  PaginatedMedia,
  ProductionCompany,
  ProductionCountry,
  SpokenLanguage,
  Videos,
  WatchProviders,
} from "./detail-types";

export interface TvCreator {
  id: number;
  name: string;
  profile_path: string | null;
}

export interface TvNetwork {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country?: string;
}

/** Dizi detayında `seasons` dizisiyle gelen sezon özeti (bölüm listesi içermez). */
export interface TvSeasonSummary {
  air_date?: string;
  episode_count?: number;
  id: number;
  name?: string;
  overview?: string;
  poster_path: string | null;
  season_number: number;
  vote_average?: number;
}

/** Son yayınlanan / yayınlanacak bölüm bilgisi için küçük tip. */
export interface TvEpisodeAirInfo {
  id: number;
  name?: string;
  overview?: string;
  air_date?: string | null;
  episode_number?: number;
  season_number?: number;
  runtime?: number | null;
  still_path: string | null;
  vote_average?: number;
}

/** Dizi detay modeli; normalize edilmemiş, TV alan adları korunur. */
export interface TvDetailModel {
  id: number;
  name?: string;
  original_name?: string;
  original_language?: string;
  tagline?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genres?: Genre[];
  first_air_date?: string;
  last_air_date?: string;
  status?: string;
  in_production?: boolean;
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  created_by?: TvCreator[];
  networks?: TvNetwork[];
  production_companies?: ProductionCompany[];
  production_countries?: ProductionCountry[];
  spoken_languages?: SpokenLanguage[];
  origin_country?: string[];
  homepage?: string | null;
  seasons?: TvSeasonSummary[];
  next_episode_to_air?: TvEpisodeAirInfo | null;
  last_episode_to_air?: TvEpisodeAirInfo | null;
  credits?: Credits;
  external_ids?: ExternalIds;
  images?: Images;
  /** TV yanıtında anahtar kelimeler `results` altında gelir. */
  keywords?: { results?: KeywordItem[] };
  recommendations?: PaginatedMedia;
  similar?: PaginatedMedia;
  videos?: Videos;
  "watch/providers"?: WatchProviders;
}

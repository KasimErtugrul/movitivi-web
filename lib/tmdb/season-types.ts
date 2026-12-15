// /tv/{id}/season/{n} yanıtı için tipler.
import type { ImageAsset, VideoResult } from "./detail-types";

/** Bölüm künyesinde geçen kişi (oyuncu veya ekip). */
export interface TvEpisodePerson {
  id: number;
  name: string;
  character?: string;
  job?: string;
  profile_path: string | null;
}

export interface TvEpisodeModel {
  id: number;
  name?: string;
  overview?: string;
  air_date?: string | null;
  episode_number?: number;
  season_number?: number;
  runtime?: number | null;
  still_path: string | null;
  vote_average?: number;
  vote_count?: number;
  crew?: TvEpisodePerson[];
  guest_stars?: TvEpisodePerson[];
}

export interface TvSeasonDetailModel {
  id: number;
  name?: string;
  overview?: string;
  air_date?: string | null;
  season_number?: number;
  poster_path: string | null;
  episodes?: TvEpisodeModel[];
  images?: { backdrops?: ImageAsset[]; posters?: ImageAsset[] };
  videos?: { results?: VideoResult[] };
}

/** Sezon sayfasında dizi adını göstermek için hafif /tv/{id} modeli. */
export interface TvLiteModel {
  id: number;
  name?: string;
  original_name?: string;
}

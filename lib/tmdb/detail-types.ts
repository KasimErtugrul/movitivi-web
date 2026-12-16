// Film/dizi detay sayfası için tipler.
export interface Genre {
  id: number;
  name: string;
}

export interface BelongsToCollection {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export interface CastMember {
  adult?: boolean;
  gender?: number;
  id: number;
  known_for_department?: string;
  name: string;
  original_name?: string;
  popularity?: number;
  profile_path: string | null;
  cast_id?: number;
  character?: string;
  credit_id?: string;
  order?: number;
  department?: string;
  job?: string;
}

export interface Credits {
  cast: CastMember[];
  crew: CastMember[];
}

export interface ExternalIds {
  imdb_id?: string | null;
  wikidata_id?: string | null;
  facebook_id?: string | null;
  instagram_id?: string | null;
  twitter_id?: string | null;
}

export interface ImageAsset {
  aspect_ratio?: number;
  height?: number;
  iso_3166_1?: string | null;
  iso_639_1?: string | null;
  file_path: string;
  vote_average?: number;
  vote_count?: number;
  width?: number;
}

export interface Images {
  backdrops: ImageAsset[];
  logos: ImageAsset[];
  posters: ImageAsset[];
}

export interface KeywordItem {
  id: number;
  name: string;
}

export interface Keywords {
  keywords: KeywordItem[];
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country?: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  english_name?: string;
  iso_639_1?: string;
  name: string;
}

export interface MediaListResult {
  adult?: boolean;
  backdrop_path: string | null;
  genre_ids?: number[];
  id: number;
  title?: string;
  name?: string;
  original_language?: string;
  original_title?: string;
  overview?: string;
  popularity?: number;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  video?: boolean;
  vote_average?: number;
  vote_count?: number;
  media_type?: string;
}

export interface PaginatedMedia {
  page: number;
  results: MediaListResult[];
  total_pages: number;
  total_results: number;
}

export interface VideoResult {
  iso_639_1?: string;
  iso_3166_1?: string;
  name: string;
  key: string;
  site: string;
  size?: number;
  type: string;
  official?: boolean;
  id: string;
  published_at?: string;
}

export interface Videos {
  results: VideoResult[];
}

export interface WatchProviderItem {
  logo_path: string;
  provider_id: number;
  provider_name: string;
  display_priority?: number;
}

export interface WatchProviderCountry {
  link?: string;
  flatrate?: WatchProviderItem[];
  rent?: WatchProviderItem[];
  buy?: WatchProviderItem[];
  /** Reklam destekli seçenek; bazı ülkelerde döner (TMDB dokümanı). */
  ads?: WatchProviderItem[];
  free?: WatchProviderItem[];
}

export interface WatchProviders {
  results?: Record<string, WatchProviderCountry>;
}

/** Film ve dizi detayının ortak (normalize edilmiş) modeli. */
export interface MovieDetailModel {
  id: number;
  adult?: boolean;
  backdrop_path: string | null;
  belongs_to_collection?: BelongsToCollection | null;
  budget?: number;
  genres?: Genre[];
  homepage?: string | null;
  imdb_id?: string | null;
  origin_country?: string[];
  original_language?: string;
  original_title?: string;
  overview?: string;
  popularity?: number;
  poster_path: string | null;
  production_companies?: ProductionCompany[];
  production_countries?: ProductionCountry[];
  release_date?: string;
  revenue?: number;
  runtime?: number;
  spoken_languages?: SpokenLanguage[];
  status?: string;
  tagline?: string;
  title?: string;
  name?: string;
  video?: boolean;
  vote_average?: number;
  vote_count?: number;
  credits?: Credits;
  external_ids?: ExternalIds;
  images?: Images;
  keywords?: Keywords;
  recommendations?: PaginatedMedia;
  similar?: PaginatedMedia;
  videos?: Videos;
  "watch/providers"?: WatchProviders;
}

/** TMDB'nin ham dizi yanıtı; `normalizeTv` bunu MovieDetailModel'e çevirir. */
export interface TvDetailRaw
  extends Omit<
    MovieDetailModel,
    "title" | "release_date" | "runtime" | "keywords"
  > {
  original_name?: string;
  first_air_date?: string;
  episode_run_time?: number[];
  created_by?: { id: number; name: string; profile_path: string | null }[];
  keywords?: { results?: KeywordItem[] };
}

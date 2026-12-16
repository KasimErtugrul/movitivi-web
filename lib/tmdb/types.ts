// Liste ve arama yanıtlarında kullanılan tipler.
export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: "movie" | "tv" | "person";
}

export interface TmdbListResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface KnownForItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: "movie" | "tv";
}

export type SearchType =
  | "all"
  | "movie"
  | "tv"
  | "person"
  | "collection"
  | "company"
  | "keyword";

export interface MultiSearchResult {
  id: number;
  media_type: "movie" | "tv" | "person" | "collection" | "company" | "keyword";
  title?: string;
  original_title?: string;
  name?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  /** Şirket arama sonucunda gelir. */
  logo_path?: string | null;
  /** Şirket arama sonucunda ülke kodu (ör. "TR") gelir. */
  origin_country?: string;
  vote_average?: number;
  popularity?: number;
  release_date?: string;
  first_air_date?: string;
  known_for_department?: string;
  known_for?: KnownForItem[];
}

export type MultiSearchResponse = TmdbListResponse<MultiSearchResult>;

export const EMPTY_SEARCH_RESPONSE: MultiSearchResponse = {
  page: 1,
  results: [],
  total_pages: 0,
  total_results: 0,
};

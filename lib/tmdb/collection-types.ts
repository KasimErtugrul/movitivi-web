// /collection/{id} yanıtı için tipler. Parçalar TMDB'nin ham film modelini taşır.
import type { Images } from "./detail-types";

export interface CollectionPart {
  adult?: boolean;
  backdrop_path: string | null;
  genre_ids?: number[];
  id: number;
  title?: string;
  original_language?: string;
  original_title?: string;
  overview?: string;
  popularity?: number;
  poster_path: string | null;
  release_date?: string;
  video?: boolean;
  vote_average?: number;
  vote_count?: number;
  media_type?: string;
}

export interface CollectionModel {
  id: number;
  name: string;
  original_name?: string;
  original_language?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: CollectionPart[];
  /** append_to_response=images ile gelen galeri görselleri. */
  images?: Images;
}

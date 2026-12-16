// /person/{id} yanıtı için tipler.
import type { ImageAsset } from "./detail-types";

/** combined_credits içindeki ham kredi kaydı (film + dizi karışık). */
export interface PersonCreditRaw {
  adult?: boolean;
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  character?: string;
  job?: string;
  department?: string;
  episode_count?: number;
  /** combined_credits yanıtlarında gelir; tür etiketleri için kullanılır. */
  genre_ids?: number[];
}

export interface PersonExternalIds {
  facebook_id?: string | null;
  instagram_id?: string | null;
  twitter_id?: string | null;
  tiktok_id?: string | null;
  youtube_id?: string | null;
}

export interface PersonModel {
  id: number;
  name: string;
  biography?: string;
  birthday?: string | null;
  deathday?: string | null;
  place_of_birth?: string | null;
  profile_path: string | null;
  known_for_department?: string;
  gender?: number;
  popularity?: number;
  also_known_as?: string[];
  homepage?: string | null;
  imdb_id?: string | null;
  external_ids?: PersonExternalIds;
  combined_credits?: { cast?: PersonCreditRaw[]; crew?: PersonCreditRaw[] };
  images?: { profiles?: ImageAsset[] };
}

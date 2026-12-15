import { assertNumericId, fetchTmdb } from "./client";
import type { MediaItem, TmdbListResponse } from "./types";

export interface KeywordModel {
  id: number;
  name: string;
}

/** Etiketin kendi bilgisi (/keyword/{id}). */
export async function getKeyword(id: string): Promise<KeywordModel> {
  return fetchTmdb<KeywordModel>(`/keyword/${assertNumericId(id)}`);
}

/** Etikete bağlı filmler (/keyword/{id}/movies). */
export async function getKeywordMovies(id: string): Promise<MediaItem[]> {
  try {
    const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
      `/keyword/${assertNumericId(id)}/movies?include_adult=false&page=1`
    );
    return data.results.map((item) => ({ ...item, media_type: "movie" as const }));
  } catch {
    return [];
  }
}

/** Etikete bağlı diziler: TMDB'nin keyword→tv ucu olmadığından discover ile. */
export async function getKeywordTv(id: string): Promise<MediaItem[]> {
  try {
    const data = await fetchTmdb<TmdbListResponse<MediaItem>>(
      `/discover/tv?with_keywords=${assertNumericId(id)}&include_adult=false&sort_by=popularity.desc&page=1`
    );
    return data.results.map((item) => ({ ...item, media_type: "tv" as const }));
  } catch {
    return [];
  }
}

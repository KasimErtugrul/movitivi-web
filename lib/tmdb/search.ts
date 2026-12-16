import { fetchTmdb } from "./client";
import {
  EMPTY_SEARCH_RESPONSE,
  type MultiSearchResponse,
  type MultiSearchResult,
  type SearchType,
} from "./types";

const SEARCH_TYPES: readonly SearchType[] = [
  "all",
  "movie",
  "tv",
  "person",
  "collection",
  "company",
  "keyword",
];
const RESULT_TYPES: readonly string[] = ["movie", "tv", "person"];
const MAX_PAGE = 500;

export function parseSearchType(value: unknown): SearchType {
  return SEARCH_TYPES.includes(value as SearchType)
    ? (value as SearchType)
    : "all";
}

export function parsePage(value: unknown): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? Math.min(n, MAX_PAGE) : 1;
}

/** Koleksiyon/şirket/etiket uçlarında include_adult parametresi yoktur. */
const ADULT_PARAM_TYPES: readonly SearchType[] = ["movie", "tv", "person", "all"];

function endpointFor(type: SearchType): string {
  return type === "all" ? "/search/multi" : `/search/${type}`;
}

/**
 * Tür seçiliyse TMDB'nin tür-özel uçlarını kullanırız; böylece sayfalama ve
 * toplam sayı seçili türe göre doğru gelir (eski kod filtreyi sadece o anki
 * sayfa üzerinde istemci tarafında yapıyordu).
 */
export async function searchMedia(
  query: string,
  page = 1,
  type: SearchType = "all"
): Promise<MultiSearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) return EMPTY_SEARCH_RESPONSE;

  const adultParam = ADULT_PARAM_TYPES.includes(type)
    ? "&include_adult=false"
    : "";
  const data = await fetchTmdb<MultiSearchResponse>(
    `${endpointFor(type)}?query=${encodeURIComponent(trimmed)}${adultParam}&page=${parsePage(page)}`,
    { revalidate: 600 }
  );

  const results: MultiSearchResult[] =
    type === "all"
      ? data.results.filter((r) => RESULT_TYPES.includes(r.media_type))
      : data.results.map((r) => ({ ...r, media_type: type }));

  return { ...data, results };
}

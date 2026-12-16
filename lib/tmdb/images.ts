// Sır içermeyen, hem sunucu hem istemci bileşenlerinin güvenle import edebileceği yardımcılar.
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type TmdbImageSize =
  | "w45"
  | "w92"
  | "w342"
  | "w500"
  | "w780"
  | "original";

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: TmdbImageSize = "w500"
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

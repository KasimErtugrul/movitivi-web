import type { SearchType } from "@/lib/tmdb/types";

/** /search sayfasının paylaşılabilir URL'ini üretir. */
export function buildSearchUrl(q: string, type: SearchType, page: number): string {
  const params = new URLSearchParams();
  const trimmed = q.trim();
  if (trimmed) params.set("q", trimmed);
  if (type !== "all") params.set("type", type);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/search?${qs}` : "/search";
}

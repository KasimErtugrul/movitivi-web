import type { MetadataRoute } from "next";
import { fetchTmdb } from "@/lib/tmdb/client";
import { HOME_LISTS } from "@/lib/home-lists";
import { absoluteUrl } from "@/lib/site";

interface PopularPage {
  results?: { id: number }[];
}

// Popüler film/dizi id'leri: sitemap'e detay sayfalarını ekler.
// Build ortamında TMDB anahtarı yoksa statik sayfalarla yetinir.
async function popularIds(kind: "movie" | "tv"): Promise<number[]> {
  const pages = await Promise.allSettled(
    [1, 2].map((page) =>
      fetchTmdb<PopularPage>(`/${kind}/popular?page=${page}`, {
        revalidate: 86_400,
      })
    )
  );
  return pages.flatMap((p) =>
    p.status === "fulfilled" ? (p.value.results?.map((r) => r.id) ?? []) : []
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [movieIds, tvIds] = await Promise.all([
    popularIds("movie"),
    popularIds("tv"),
  ]);

  const staticEntries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "hourly", priority: 1 },
    ...HOME_LISTS.map((def) => ({
      url: absoluteUrl(`/liste/${def.id}`),
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...movieIds.map((id) => ({
      url: absoluteUrl(`/movie/${id}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...tvIds.map((id) => ({
      url: absoluteUrl(`/tv/${id}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  return staticEntries;
}

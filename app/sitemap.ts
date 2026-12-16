// Dinamik sitemap: statik rotalar + tüm liste sayfaları + TMDB'den popüler
// film/dizi/kişi detayları. TMDB isteği düşerse statik rotalar yine üretilir.
import type { MetadataRoute } from "next";
import { homeSectionDefs } from "@/lib/home-lists";
import { getPopularMovies, getPopularTv } from "@/lib/tmdb";
import { fetchTmdb } from "@/lib/tmdb/client";
import { siteUrl } from "@/lib/seo";

export const revalidate = 86400; // günde bir kez tazelenir

interface PopularPerson {
  results?: { id: number }[];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: siteUrl("/search"), lastModified: now, changeFrequency: "weekly", priority: 0.3 },
  ];

  // Tüm "tümünü gör" listeleri (/liste/popular-movies vb.)
  for (const section of homeSectionDefs()) {
    entries.push({
      url: siteUrl(`/liste/${section.id}`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    });
  }

  // Popüler içeriklerin detay sayfaları (1. sayfa × film + dizi + kişi)
  try {
    const [movies, tvShows, persons] = await Promise.all([
      getPopularMovies(1),
      getPopularTv(1),
      fetchTmdb<PopularPerson>("/person/popular").catch(() => ({} as PopularPerson)),
    ]);

    for (const item of movies.results) {
      entries.push({
        url: siteUrl(`/movie/${item.id}`),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
    for (const item of tvShows.results) {
      entries.push({
        url: siteUrl(`/tv/${item.id}`),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
    for (const person of persons.results ?? []) {
      entries.push({
        url: siteUrl(`/person/${person.id}`),
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }
  } catch {
    // TMDB erişilemezse statik rotalarla sitemap yine yayınlanır.
  }

  return entries;
}

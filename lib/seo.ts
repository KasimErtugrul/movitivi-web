/* eslint-disable complexity, max-lines */
// SEO katmanı: tüm metadata ve JSON-LD üretimi tek noktada toplanır.
// Bileşenler yalnızca buradaki yardımcıları kullanır; her sayfa ayrı ayrı
// kanonik URL, OpenGraph ve yapılandırılmış veri üretir.

import type { Metadata } from "next";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

export const SITE_NAME = "MoviTivi";
export const SITE_TITLE_DEFAULT = "MoviTivi — Film, Dizi ve Oyuncu Keşfet";
export const SITE_DESCRIPTION =
  "Vizyondaki filmler, popüler diziler, oyuncular ve Türk yapımları: puanlar, fragmanlar, oyuncu kadroları ve öneriler MoviTivi'de.";

/** Üretim alan adı; Vercel'de NEXT_PUBLIC_SITE_URL ile override edilir. */
export function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    "https://movitivi-web.vercel.app"
  );
}

/** Path'i mutlak URL'e çevirir. */
export function siteUrl(path = "/"): string {
  const origin = siteOrigin();
  return path.startsWith("/") ? `${origin}${path}` : `${origin}/${path}`;
}

/** TMDB poster/backdrop yolunu mutlak URL'e çevirir. */
export function absoluteTmdbImage(
  path: string | null | undefined,
  size: "w342" | "w500" | "w780" | "original" = "w780"
): string | undefined {
  return getTmdbImageUrl(path, size) ?? undefined;
}

/** Açıklama metinlerini arama motoru limitine (≈160) sığdırır. */
export function truncate(text: string | null | undefined, max = 160): string {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max)}…`;
}

/** "2026-02-13" → "2026"; boş/eksikse null. */
export function yearOf(date?: string | null): string | null {
  return date && /^\d{4}/.test(date) ? date.slice(0, 4) : null;
}

/** Dakikayı ISO 8601 süreye çevirir: 150 → "PT2H30M". */
export function isoDuration(minutes?: number | null): string | undefined {
  if (!minutes || minutes <= 0) return undefined;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `PT${h > 0 ? `${h}H` : ""}${m > 0 ? `${m}M` : ""}` || undefined;
}

interface PageMetaInput {
  title: string;
  description: string;
  /** Kök layout'taki "%s | MoviTivi" şablonuna dahil edilmemiş ham başlık. */
  rawTitle?: boolean;
  /** Sitenin köküne göre path, örn. "/movie/123". */
  path?: string;
  images?: string[];
  /** OpenGraph tipi; filmsel içeriklerde video.movie / video.tv_show / video.episode. */
  ogType?:
    | "website"
    | "article"
    | "profile"
    | "video.movie"
    | "video.tv_show"
    | "video.episode";
  publishedTime?: string;
  noIndex?: boolean;
}

/** Sayfalar için ortak metadata üretici: canonical + OG + Twitter tek seferde. */
export function buildPageMetadata({
  title,
  description,
  rawTitle = false,
  path = "/",
  images,
  ogType = "website",
  publishedTime,
  noIndex = false,
}: PageMetaInput): Metadata {
  const url = siteUrl(path);
  const ogImages = images?.length ? images : ["/og.png"].map((p) => siteUrl(p));
  return {
    title: rawTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: noIndex
      ? { index: false, follow: true, googleBot: { index: false, follow: true } }
      : { index: true, follow: true },
    openGraph: {
      type: ogType,
      url,
      siteName: SITE_NAME,
      locale: "tr_TR",
      title,
      description,
      images: ogImages,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages,
    },
  };
}

// --- JSON-LD (yapılandırılmış veri) üreticileri ---

export interface Crumb {
  name: string;
  path?: string;
}

/** Google'ın breadcrumb zengin sonucu için BreadcrumbList şeması. */
export function breadcrumbJsonLd(crumbs: Crumb[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      ...(crumb.path ? { item: siteUrl(crumb.path) } : {}),
    })),
  };
}

interface RatingInput {
  vote_average?: number;
  vote_count?: number;
}

/** TMDB puanını AggregateRating'e çevirir; yeterli oy yoksa tanımsız döner. */
function aggregateRating({ vote_average, vote_count }: RatingInput) {
  if (!vote_average || !vote_count || vote_count < 5) return undefined;
  return {
    "@type": "AggregateRating",
    ratingValue: Number(vote_average.toFixed(1)),
    ratingCount: vote_count,
    bestRating: 10,
    worstRating: 1,
  };
}

interface MovieJsonLdInput {
  id: number;
  title: string;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  releaseDate?: string;
  runtime?: number | null;
  genres?: { name: string }[];
  vote_average?: number;
  vote_count?: number;
  cast?: { name: string; character?: string }[];
  directors?: string[];
  trailerKey?: string | null;
}

/** Film detayı için schema.org/Movie. */
export function movieJsonLd(input: MovieJsonLdInput): Record<string, unknown> {
  const image =
    absoluteTmdbImage(input.backdropPath ?? input.posterPath, "w780") ??
    absoluteTmdbImage(input.posterPath, "w780");
  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: input.title,
    url: siteUrl(`/movie/${input.id}`),
    ...(image ? { image } : {}),
    ...(input.overview ? { description: truncate(input.overview, 400) } : {}),
    ...(input.releaseDate ? { datePublished: input.releaseDate } : {}),
    ...(input.runtime ? { duration: isoDuration(input.runtime) } : {}),
    ...(input.genres?.length
      ? { genre: input.genres.map((g) => g.name) }
      : {}),
    ...(aggregateRating(input) ? { aggregateRating: aggregateRating(input) } : {}),
    ...(input.cast?.length
      ? {
          actor: input.cast.slice(0, 12).map((c) => ({
            "@type": "Person",
            name: c.name,
            ...(c.character ? { characterName: c.character } : {}),
          })),
        }
      : {}),
    ...(input.directors?.length
      ? {
          director: input.directors.map((name) => ({
            "@type": "Person",
            name,
          })),
        }
      : {}),
    ...(input.trailerKey
      ? {
          trailer: {
            "@type": "VideoObject",
            name: `${input.title} — Fragman`,
            embedUrl: `https://www.youtube.com/embed/${input.trailerKey}`,
          },
        }
      : {}),
  };
}

interface TvJsonLdInput {
  id: number;
  name: string;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  firstAirDate?: string;
  lastAirDate?: string;
  genres?: { name: string }[];
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  vote_average?: number;
  vote_count?: number;
  creators?: string[];
  cast?: { name: string; character?: string }[];
}

/** Dizi detayı için schema.org/TVSeries. */
export function tvJsonLd(input: TvJsonLdInput): Record<string, unknown> {
  const image =
    absoluteTmdbImage(input.backdropPath ?? input.posterPath, "w780") ??
    absoluteTmdbImage(input.posterPath, "w780");
  return {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: input.name,
    url: siteUrl(`/tv/${input.id}`),
    ...(image ? { image } : {}),
    ...(input.overview ? { description: truncate(input.overview, 400) } : {}),
    ...(input.firstAirDate ? { startDate: input.firstAirDate } : {}),
    ...(input.lastAirDate ? { endDate: input.lastAirDate } : {}),
    ...(input.numberOfSeasons ? { numberOfSeasons: input.numberOfSeasons } : {}),
    ...(input.numberOfEpisodes
      ? { numberOfEpisodes: input.numberOfEpisodes }
      : {}),
    ...(input.genres?.length ? { genre: input.genres.map((g) => g.name) } : {}),
    ...(aggregateRating(input)
      ? { aggregateRating: aggregateRating(input) }
      : {}),
    ...(input.creators?.length
      ? {
          creator: input.creators.map((name) => ({ "@type": "Person", name })),
        }
      : {}),
    ...(input.cast?.length
      ? {
          actor: input.cast.slice(0, 12).map((c) => ({
            "@type": "Person",
            name: c.name,
            ...(c.character ? { characterName: c.character } : {}),
          })),
        }
      : {}),
  };
}

interface PersonJsonLdInput {
  id: number;
  name: string;
  biography?: string;
  profilePath?: string | null;
  birthday?: string | null;
  deathday?: string | null;
  placeOfBirth?: string | null;
  department?: string | null;
  imdbId?: string | null;
}

/** Oyuncu/isyirci sayfası için schema.org/Person. */
export function personJsonLd(input: PersonJsonLdInput): Record<string, unknown> {
  const image = absoluteTmdbImage(input.profilePath, "w780");
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: input.name,
    url: siteUrl(`/person/${input.id}`),
    ...(image ? { image } : {}),
    ...(input.biography ? { description: truncate(input.biography, 400) } : {}),
    ...(input.birthday ? { birthDate: input.birthday } : {}),
    ...(input.deathday ? { deathDate: input.deathday } : {}),
    ...(input.placeOfBirth ? { birthPlace: input.placeOfBirth } : {}),
    ...(input.department ? { jobTitle: input.department } : {}),
    ...(input.imdbId ? { sameAs: [`https://www.imdb.com/name/${input.imdbId}/`] } : {}),
  };
}

interface SeasonJsonLdInput {
  showId: number;
  showName: string;
  seasonNumber?: number;
  name?: string;
  overview?: string;
  airDate?: string | null;
  episodeCount?: number;
}

/** Sezon sayfası için schema.org/TVSeason. */
export function seasonJsonLd(input: SeasonJsonLdInput): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "TVSeason",
    ...(input.name ? { name: input.name } : {}),
    url: siteUrl(`/tv/${input.showId}/season/${input.seasonNumber ?? 1}`),
    ...(input.overview ? { description: truncate(input.overview, 400) } : {}),
    ...(input.airDate ? { datePublished: input.airDate } : {}),
    ...(input.episodeCount ? { numberOfEpisodes: input.episodeCount } : {}),
    partOfSeries: {
      "@type": "TVSeries",
      name: input.showName,
      url: siteUrl(`/tv/${input.showId}`),
    },
  };
}

interface EpisodeJsonLdInput {
  showId: number;
  showName: string;
  seasonNumber?: number;
  episodeNumber?: number;
  name?: string;
  overview?: string;
  airDate?: string | null;
  stillPath?: string | null;
  vote_average?: number;
  vote_count?: number;
  directors?: string[];
  writers?: string[];
}

/** Bölüm sayfası için schema.org/TVEpisode. */
export function episodeJsonLd(input: EpisodeJsonLdInput): Record<string, unknown> {
  const season = input.seasonNumber ?? 1;
  const episode = input.episodeNumber ?? 1;
  const image = absoluteTmdbImage(input.stillPath, "w780");
  return {
    "@context": "https://schema.org",
    "@type": "TVEpisode",
    ...(input.name ? { name: input.name } : {}),
    url: siteUrl(`/tv/${input.showId}/season/${season}/episode/${episode}`),
    ...(image ? { image } : {}),
    ...(input.overview ? { description: truncate(input.overview, 400) } : {}),
    ...(input.airDate ? { datePublished: input.airDate } : {}),
    episodeNumber: episode,
    ...(aggregateRating(input)
      ? { aggregateRating: aggregateRating(input) }
      : {}),
    partOfSeason: {
      "@type": "TVSeason",
      seasonNumber: season,
    },
    partOfSeries: {
      "@type": "TVSeries",
      name: input.showName,
      url: siteUrl(`/tv/${input.showId}`),
    },
    ...(input.directors?.length
      ? {
          director: input.directors.map((name) => ({
            "@type": "Person",
            name,
          })),
        }
      : {}),
    ...(input.writers?.length
      ? {
          writer: input.writers.map((name) => ({ "@type": "Person", name })),
        }
      : {}),
  };
}

/** Ana sayfa: WebSite + arama kutusu zengin sonucu (sitelinks searchbox). */
export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl("/"),
    description: SITE_DESCRIPTION,
    inLanguage: "tr-TR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl("/search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

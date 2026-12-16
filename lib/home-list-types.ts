// Ana sayfa şeritlerinin ortak tipleri ve tarih yardımcıları.
// Sunucu tarafı registry (home-lists.ts) ile istemci şerit bileşeni paylaşır.

export type HomeTab = "movie" | "tv" | "turkish";

/** Mevcut trending uç noktalarını kullanan hazır listeler. */
export type HomeListPreset =
  | "now_playing"
  | "popular_movies"
  | "top_rated_movies"
  | "upcoming_movies"
  | "airing_today_tv"
  | "popular_tv"
  | "top_rated_tv"
  | "on_the_air_tv";

export interface HomeListDef {
  /** /api/home-list?list= çağrısında kullanılan kararlı kimlik. */
  id: string;
  /** Şeridin ana sekmesi; yalnızca `tabs` veriliyorsa tanımsız bırakılabilir. */
  tab?: HomeTab;
  /** Şeridin görüneceği sekmeler; tanımsızsa yalnızca `tab`. */
  tabs?: HomeTab[];
  eyebrow: string;
  title: string;
  mediaType: "movie" | "tv";
  /** "Yakında" rozeti + tarih gösterimi (upcoming listesi). */
  upcoming?: boolean;
  /** Discover parametreleri; preset listelerde tanımsız. */
  params?: Record<string, string>;
  preset?: HomeListPreset;
}

/** İstemciye taşınabilen sade şerit tanımı (fonksiyon içermez). */
export interface HomeSectionDef {
  id: string;
  eyebrow: string;
  title: string;
  mediaType: "movie" | "tv";
  /** Şeridin görüneceği tüm sekmeler; homeSectionDefs doldurur. */
  tabs: HomeTab[];
  upcoming?: boolean;
}

/** "Tümünü gör" sayfası ve şerit isteklerinin sayfalı sonucu. */
export interface HomeListPage {
  results: import("./tmdb/types").MediaItem[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Bugünden N gün önce, YYYY-MM-DD. */
export function daysAgoIso(days: number): string {
  return isoDate(new Date(Date.now() - days * 86_400_000));
}

export function currentYear(): string {
  return String(new Date().getFullYear());
}

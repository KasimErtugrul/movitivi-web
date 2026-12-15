// Ana sayfa şeritlerinin ortak tipleri ve tarih yardımcıları.
// Sunucu tarafı registry (home-lists.ts) ile istemci şerit bileşeni paylaşır.

// turkish: ana sayfa (Türkçe içerik); movie/tv: Filmler / Diziler sekmeleri.
export type HomeTab = "turkish" | "movie" | "tv";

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
  /** Şeridin göründüğü sekmeler (Türkçe listeler hem ana sayfa hem film/dizi). */
  tabs: HomeTab[];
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
  tabs: HomeTab[];
  eyebrow: string;
  title: string;
  mediaType: "movie" | "tv";
  upcoming?: boolean;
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

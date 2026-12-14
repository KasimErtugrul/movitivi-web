// Dizi detayına özgü saf yardımcılar: formatlama, etiketleme, seçim.
// Bileşenlerde mantık biriktirmemek için burada yaşar (bkz. ARCHITECTURE.md).
import type { TvSeasonSummary } from "@/lib/tmdb/tv-types";

/** TMDB durum değerlerinin Türkçe karşılıkları. */
const TV_STATUS_TR: Record<string, string> = {
  "Returning Series": "Devam Ediyor",
  Ended: "Tamamlandı",
  Canceled: "İptal Edildi",
  "In Production": "Yapım Aşamasında",
  Planned: "Planlanıyor",
  Pilot: "Pilot Bölüm",
};

export function tvStatusLabel(show: {
  status?: string;
  in_production?: boolean;
}): string {
  const mapped = show.status ? TV_STATUS_TR[show.status] : undefined;
  if (mapped) return mapped;
  return show.in_production ? "Devam Ediyor" : "Tamamlandı";
}

/** Seri hâlâ yayınlanıyor mu? (rozet rengi için) */
export function tvStatusIsLive(show: {
  status?: string;
  in_production?: boolean;
}): boolean {
  return show.in_production === true || show.status === "Returning Series";
}

/** "2008 – 2013" ya da devam eden seride "2008 – ...". */
export function tvRunYears(
  firstAirDate?: string,
  lastAirDate?: string,
  inProduction?: boolean
): string | null {
  if (!firstAirDate) return null;
  const start = firstAirDate.slice(0, 4);
  if (inProduction || !lastAirDate) return `${start} – ...`;
  const end = lastAirDate.slice(0, 4);
  return start === end ? start : `${start} – ${end}`;
}

/** "5 Sezon • 62 Bölüm" özet satırı. */
export function tvScaleText(
  numberOfSeasons?: number,
  numberOfEpisodes?: number
): string | null {
  if (!numberOfSeasons && !numberOfEpisodes) return null;
  const seasons = numberOfSeasons ? `${numberOfSeasons} Sezon` : null;
  const episodes = numberOfEpisodes ? `${numberOfEpisodes} Bölüm` : null;
  if (seasons && episodes) return `${seasons} • ${episodes}`;
  return seasons || episodes;
}

/** Kart listesi için gösterilebilir sezonlar: boş sezonlar ayıklanır, sıralanır. */
export function listableSeasons(
  seasons?: TvSeasonSummary[]
): TvSeasonSummary[] {
  return (seasons ?? [])
    .filter((s) => (s.episode_count ?? 0) > 0)
    .sort((a, b) => a.season_number - b.season_number);
}

/** "Specials" → "Özel Bölümler"; diğerleri TMDB adı ya da "Sezon N". */
export function seasonDisplayName(season: TvSeasonSummary): string {
  if (season.season_number === 0) return "Özel Bölümler";
  if (season.name && season.name !== "Specials") return season.name;
  return `Sezon ${season.season_number}`;
}

/** Sonraki bölüm için "S1B5" kısaltması. */
export function episodeCode(
  episodeNumber?: number | null,
  seasonNumber?: number | null
): string | null {
  if (!seasonNumber || !episodeNumber) return null;
  return `S${seasonNumber}B${episodeNumber}`;
}

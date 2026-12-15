// Sezon detay sayfası için saf yardımcılar: bölüm künyesi, sıralama, ortalamalar.
import type { TvEpisodeModel } from "./tmdb/season-types";

/** Sezon başlığı: 0. sezon "Özel Bölümler", değilse TMDB adı ya da "Sezon N". */
export function seasonTitle(season: {
  season_number?: number;
  name?: string;
}): string {
  if (season.season_number === 0) return "Özel Bölümler";
  if (season.name) return season.name;
  return `Sezon ${season.season_number ?? ""}`.trim();
}

/** Bölümleri bölüm numarasına göre artan sıralar. */
export function sortEpisodes(episodes?: TvEpisodeModel[]): TvEpisodeModel[] {
  return [...(episodes ?? [])].sort(
    (a, b) => (a.episode_number ?? 0) - (b.episode_number ?? 0)
  );
}

/** Bir meslekteki kişiler: tekrarsız, künye sırasında. */
function crewByJob(episode: TvEpisodeModel, job: string): string[] {
  const names: string[] = [];
  for (const person of episode.crew ?? []) {
    if (person.job === job && !names.includes(person.name)) names.push(person.name);
  }
  return names;
}

export function episodeDirectors(episode: TvEpisodeModel): string[] {
  return crewByJob(episode, "Director");
}

export function episodeWriters(episode: TvEpisodeModel): string[] {
  return crewByJob(episode, "Writer");
}

/** Sezonun puan ortalaması: puanı olan bölümler üzerinden; yoksa null. */
export function seasonAverageVote(episodes?: TvEpisodeModel[]): number | null {
  const voted = (episodes ?? []).filter((ep) => (ep.vote_average ?? 0) > 0);
  if (voted.length === 0) return null;
  const total = voted.reduce((sum, ep) => sum + (ep.vote_average ?? 0), 0);
  return total / voted.length;
}

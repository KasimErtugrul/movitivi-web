// Kişi sayfası için saf yardımcılar: yaş hesabı, kredi birleştirme, kronoloji.
import type { PersonCreditRaw } from "./tmdb/person-types";

const DEPARTMENT_LABELS: Record<string, string> = {
  Acting: "Oyunculuk",
  Directing: "Yönetmenlik",
  Production: "Yapımcılık",
  Writing: "Senaryo",
  Camera: "Görüntü Yönetmenliği",
  Sound: "Müzik",
  Art: "Sanat Yönetmenliği",
  Editing: "Kurgu",
  Costume: "Kostüm Tasarımı",
};

export function departmentLabel(department?: string): string {
  if (department && DEPARTMENT_LABELS[department]) return DEPARTMENT_LABELS[department];
  return department || "Sinema";
}

/** Verilen tarihte, doğum tarihine göre yaş; geçersizse null. */
export function ageAt(birthday: string, onDate: string): number | null {
  const birth = new Date(birthday);
  const day = new Date(onDate);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(day.getTime())) return null;
  let age = day.getFullYear() - birth.getFullYear();
  const monthDiff = day.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && day.getDate() < birth.getDate())) age--;
  return age >= 0 && age < 130 ? age : null;
}

/** Güncel yaş (veya vefat anındaki yaş) metni. */
export function ageText(person: {
  birthday?: string | null;
  deathday?: string | null;
}): string | null {
  if (!person.birthday) return null;
  const reference = person.deathday || new Date().toISOString().slice(0, 10);
  const age = ageAt(person.birthday, reference);
  return age === null ? null : `${age} yaşında`;
}

/** Kronolojide gösterilecek sadeleştirilmiş kredi kaydı. */
export interface PersonCredit {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  date?: string;
  posterPath: string | null;
  rating?: number;
  roles: string[];
  episodeCount?: number;
}

function creditTitle(raw: PersonCreditRaw): string {
  return raw.title || raw.name || raw.original_title || raw.original_name || "Başlıksız";
}

function roleLabel(raw: PersonCreditRaw): string | null {
  if (raw.character) return raw.character;
  if (raw.job) return raw.job;
  if (raw.department) return departmentLabel(raw.department);
  return null;
}

/** Cast + crew kredilerini tek listeye indirger; aynı yapım tek satırda birleşir. */
export function mergePersonCredits(
  cast?: PersonCreditRaw[],
  crew?: PersonCreditRaw[]
): PersonCredit[] {
  const map = new Map<string, PersonCredit>();
  for (const raw of [...(cast ?? []), ...(crew ?? [])]) {
    const mediaType: "movie" | "tv" = raw.media_type === "tv" ? "tv" : "movie";
    const key = `${mediaType}-${raw.id}`;
    const date = raw.release_date || raw.first_air_date || undefined;
    const role = roleLabel(raw);
    const existing = map.get(key);

    if (existing) {
      if (role && !existing.roles.includes(role)) existing.roles.push(role);
      if (!existing.date && date) existing.date = date;
      continue;
    }

    map.set(key, {
      id: raw.id,
      mediaType,
      title: creditTitle(raw),
      date,
      posterPath: raw.poster_path,
      rating: raw.vote_average,
      roles: role ? [role] : [],
      episodeCount: raw.episode_count,
    });
  }
  return [...map.values()];
}

/** Kronoloji grupları: yıl bazlı, azalan sırada; tarihsizler sonda. */
export function groupCreditsByYear(
  credits: PersonCredit[]
): { year: number | null; items: PersonCredit[] }[] {
  const groups = new Map<number | null, PersonCredit[]>();
  for (const credit of credits) {
    const year = credit.date && /^\d{4}/.test(credit.date) ? Number(credit.date.slice(0, 4)) : null;
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(credit);
  }
  return [...groups.entries()]
    .sort((a, b) => (a[0] === null ? 1 : b[0] === null ? -1 : b[0] - a[0]))
    .map(([year, items]) => ({ year, items }));
}

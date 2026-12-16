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
  /** Kamera önü (cast) / arkası (crew); her ikisinde de varsa "both". */
  kind: "cast" | "crew" | "both";
  /** Oynadığı karakter adı (cast kayıtlarında); yoksa tanımsız. */
  character?: string;
  /** Kamera arkası görevleri (Yönetmen, Senaryo...). */
  jobs: string[];
  /** Kredi departmanları (Oyunculuk, Yönetmenlik...). */
  departments: string[];
  /** Yapımın tür id'leri; /lib/genres ile etikete çevrilir. */
  genreIds: number[];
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

function creditYear(date?: string): number | null {
  return date && /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : null;
}

/** Cast + crew kredilerini tek listeye indirger; aynı yapım tek satırda birleşir. */
export function mergePersonCredits(
  cast?: PersonCreditRaw[],
  crew?: PersonCreditRaw[]
): PersonCredit[] {
  const map = new Map<string, PersonCredit>();
  for (const raw of cast ?? []) addCredit(map, raw, "cast");
  for (const raw of crew ?? []) addCredit(map, raw, "crew");
  return [...map.values()];
}

/** Tek ham krediyi haritaya ekler; aynı yapımsa mevcut kaydı zenginleştirir. */
function addCredit(
  map: Map<string, PersonCredit>,
  raw: PersonCreditRaw,
  source: "cast" | "crew"
): void {
  const mediaType: "movie" | "tv" = raw.media_type === "tv" ? "tv" : "movie";
  const key = `${mediaType}-${raw.id}`;
  const date = raw.release_date || raw.first_air_date || undefined;
  const role = roleLabel(raw);
  const existing = map.get(key);

  if (existing) {
    if (role && !existing.roles.includes(role)) existing.roles.push(role);
    if (!existing.date && date) existing.date = date;
    existing.kind = existing.kind === source ? source : "both";
    mergeDetail(existing, raw);
    return;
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
    kind: source,
    character: raw.character || undefined,
    jobs: raw.job ? [raw.job] : [],
    departments: raw.department ? [departmentLabel(raw.department)] : [],
    genreIds: raw.genre_ids ?? [],
  });
}

/** Karakter, görev ve tür bilgilerini var olan kayda işler. */
function mergeDetail(existing: PersonCredit, raw: PersonCreditRaw): void {
  if (raw.character && !existing.character) existing.character = raw.character;
  if (raw.job && !existing.jobs.includes(raw.job)) existing.jobs.push(raw.job);
  if (raw.department) {
    const label = departmentLabel(raw.department);
    if (!existing.departments.includes(label)) existing.departments.push(label);
  }
  for (const genreId of raw.genre_ids ?? []) {
    if (!existing.genreIds.includes(genreId)) existing.genreIds.push(genreId);
  }
}

/** Kredinin yılını döndürür; tarihsizse null. */
export function yearOfCredit(credit: PersonCredit): number | null {
  return creditYear(credit.date);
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

/** Kariyer rayı: yıl grupları eskiden yeniye; tarihsizler yolculuğun sonunda. */
export function careerSegments(
  credits: PersonCredit[]
): { year: number | null; items: PersonCredit[] }[] {
  const dated: { year: number | null; items: PersonCredit[] }[] = [];
  const undated: { year: number | null; items: PersonCredit[] }[] = [];
  for (const group of groupCreditsByYear(credits)) {
    if (group.year === null) undated.push(group);
    else dated.push(group);
  }
  return [...dated.reverse(), ...undated];
}

/** O yıl kişi kaç yaşındaydı (yıl ortası tahmini); bilinmiyorsa null. */
export function ageInYear(birthday?: string | null, year?: number | null): number | null {
  if (!birthday || !year) return null;
  return ageAt(birthday, `${year}-07-01`);
}

/** "1999 → 2024" biçiminde kariyer aralığı; tarih yoksa null. */
export function careerYearRange(credits: PersonCredit[]): string | null {
  const years = credits
    .map((credit) => (credit.date && /^\d{4}/.test(credit.date) ? Number(credit.date.slice(0, 4)) : null))
    .filter((year): year is number => year !== null)
    .sort((a, b) => a - b);
  if (years.length === 0) return null;
  const first = years[0];
  const last = years[years.length - 1];
  return first === last ? `${first}` : `${first} → ${last}`;
}

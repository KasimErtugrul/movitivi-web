// Kişi istatistikleri: kredilerden saf hesaplamalar; sunucu ve istemci kullanabilir.
import { genreLabel } from "./genres";
import { type PersonCredit, ageInYear, yearOfCredit } from "./person";

export interface YearCount {
  year: number;
  count: number;
}
export interface LabelCount {
  label: string;
  value: number;
}
export interface RatingPoint {
  year: number;
  rating: number;
}
export interface TopCredit {
  id: number;
  title: string;
  mediaType: "movie" | "tv";
  rating: number;
  year: number | null;
}

export interface PersonStats {
  total: number;
  movieCount: number;
  tvCount: number;
  castCount: number;
  crewCount: number;
  episodeTotal: number;
  avgRating: number | null;
  byYear: YearCount[];
  byDecade: LabelCount[];
  byGenre: LabelCount[];
  byDepartment: LabelCount[];
  ratingBuckets: LabelCount[];
  topRated: TopCredit[];
  ratingTrend: RatingPoint[];
  mostProductiveYear: YearCount | null;
  longestStreak: { start: number; end: number; years: number } | null;
  firstAge: number | null;
  lastAge: number | null;
}

/** Sıralı yıllar + yıl başına kredi sayısı. */
function countByYear(credits: PersonCredit[]): YearCount[] {
  const map = new Map<number, number>();
  for (const credit of credits) {
    const year = yearOfCredit(credit);
    if (year === null) continue;
    map.set(year, (map.get(year) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, count]) => ({ year, count }));
}

function toLabelCounts(map: Map<string, number>): LabelCount[] {
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

/** On yıllık gruplar: "1970'ler" etiketiyle. */
function countByDecade(years: YearCount[]): LabelCount[] {
  const map = new Map<number, number>();
  for (const { year, count } of years) {
    const decade = Math.floor(year / 10) * 10;
    map.set(decade, (map.get(decade) ?? 0) + count);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([decade, value]) => ({ label: `${decade}'ler`, value }));
}

function countByGenre(credits: PersonCredit[]): LabelCount[] {
  const map = new Map<string, number>();
  for (const credit of credits) {
    for (const genreId of credit.genreIds) {
      const label = genreLabel(genreId);
      map.set(label, (map.get(label) ?? 0) + 1);
    }
  }
  return toLabelCounts(map).slice(0, 8);
}

/** Departman dağılımı: cast kaydı Oyunculuk sayılır, crew departmanları eklenir. */
function countByDepartment(credits: PersonCredit[]): LabelCount[] {
  const map = new Map<string, number>();
  for (const credit of credits) {
    const labels =
      credit.departments.length > 0 ? credit.departments : credit.kind === "crew" ? [] : ["Oyunculuk"];
    for (const label of labels) map.set(label, (map.get(label) ?? 0) + 1);
  }
  return toLabelCounts(map);
}

const BUCKETS: { label: string; min: number; max: number }[] = [
  { label: "0–4", min: 0, max: 4 },
  { label: "4–6", min: 4, max: 6 },
  { label: "6–7", min: 6, max: 7 },
  { label: "7–8", min: 7, max: 8 },
  { label: "8–10", min: 8, max: 10.01 },
];

function ratingBuckets(credits: PersonCredit[]): LabelCount[] {
  return BUCKETS.map((bucket) => ({
    label: bucket.label,
    value: credits.filter((c) => (c.rating ?? 0) >= bucket.min && (c.rating ?? 0) < bucket.max).length,
  }));
}

function topRated(credits: PersonCredit[]): TopCredit[] {
  return credits
    .filter((c) => (c.rating ?? 0) > 0)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 6)
    .map((c) => ({
      id: c.id,
      title: c.title,
      mediaType: c.mediaType,
      rating: c.rating ?? 0,
      year: yearOfCredit(c),
    }));
}

/** Yıla göre ortalama puan trendi; puanı olan yıllar. */
function ratingTrend(credits: PersonCredit[]): RatingPoint[] {
  const map = new Map<number, { sum: number; n: number }>();
  for (const credit of credits) {
    const year = yearOfCredit(credit);
    if (year === null || !credit.rating) continue;
    const entry = map.get(year) ?? { sum: 0, n: 0 };
    entry.sum += credit.rating;
    entry.n += 1;
    map.set(year, entry);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, { sum, n }]) => ({ year, rating: Math.round((sum / n) * 10) / 10 }));
}

/** En uzun kesintisiz yıl serisi (her yıl en az bir yapım). */
function longestStreak(years: YearCount[]): PersonStats["longestStreak"] {
  if (years.length === 0) return null;
  let best = { start: years[0].year, end: years[0].year, years: 1 };
  let cur = { start: years[0].year, end: years[0].year, years: 1 };
  for (const { year } of years.slice(1)) {
    if (year === cur.end + 1) {
      cur = { ...cur, end: year, years: cur.years + 1 };
    } else {
      cur = { start: year, end: year, years: 1 };
    }
    if (cur.years > best.years) best = cur;
  }
  return best;
}

export function computePersonStats(
  credits: PersonCredit[],
  birthday?: string | null
): PersonStats {
  const byYear = countByYear(credits);
  const rated = credits.filter((c) => (c.rating ?? 0) > 0);
  const avg =
    rated.length > 0
      ? Math.round((rated.reduce((sum, c) => sum + (c.rating ?? 0), 0) / rated.length) * 10) / 10
      : null;
  const datedYears = byYear.map((y) => y.year);
  const ages = datedYears
    .map((year) => ageInYear(birthday, year))
    .filter((age): age is number => age !== null);
  const mostProductive = [...byYear].sort((a, b) => b.count - a.count)[0] ?? null;

  return {
    total: credits.length,
    movieCount: credits.filter((c) => c.mediaType === "movie").length,
    tvCount: credits.filter((c) => c.mediaType === "tv").length,
    castCount: credits.filter((c) => c.kind !== "crew").length,
    crewCount: credits.filter((c) => c.kind !== "cast").length,
    episodeTotal: credits.reduce((sum, c) => sum + (c.episodeCount ?? 0), 0),
    avgRating: avg,
    byYear,
    byDecade: countByDecade(byYear),
    byGenre: countByGenre(credits),
    byDepartment: countByDepartment(credits),
    ratingBuckets: ratingBuckets(credits),
    topRated: topRated(credits),
    ratingTrend: ratingTrend(credits),
    mostProductiveYear: mostProductive,
    longestStreak: longestStreak(byYear),
    firstAge: ages[0] ?? null,
    lastAge: ages[ages.length - 1] ?? null,
  };
}

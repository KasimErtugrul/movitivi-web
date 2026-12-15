// Koleksiyon sayfası için saf yardımcılar: tarih kontrolü, sıralama, yıl aralığı.

/** Yayın tarihi boş veya gelecekteyse film "Yakında" kabul edilir. */
export function isUnreleasedFilm(releaseDate?: string): boolean {
  if (!releaseDate) return true;
  const time = Date.parse(releaseDate);
  return Number.isNaN(time) || time > Date.now();
}

/** Parçaları yayın sırasına dizer; tarihi olmayanları en sona koyar. */
export function sortCollectionParts<T extends { release_date?: string }>(parts: T[]): T[] {
  return [...parts].sort((a, b) => {
    const left = a.release_date ?? "";
    const right = b.release_date ?? "";
    if (!left && !right) return 0;
    if (!left) return 1;
    if (!right) return -1;
    return left.localeCompare(right);
  });
}

/** Serinin yıl aralığı: "2008 – 2026" ya da tek yıl; tarih yoksa null. */
export function collectionYearRange(parts: { release_date?: string }[]): string | null {
  const years = parts
    .map((part) => Number(part.release_date?.slice(0, 4)))
    .filter((year) => Number.isInteger(year) && year > 1900);
  if (years.length === 0) return null;
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `${min}` : `${min} – ${max}`;
}

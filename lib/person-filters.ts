// Filmografi sayfası için saf filtreleme ve sıralama mantığı.
// URL parametreleri: ?sirala=ad|yil|yas|puan|karakter&yon=artan|azalan&rol=onu|arkasi&tur=<genreId>
import { ageInYear, type PersonCredit, yearOfCredit } from "./person";
import { genreLabel } from "./genres";

export type SortField = "ad" | "yil" | "yas" | "puan" | "karakter";
export type SortDir = "artan" | "azalan";
export type RoleFilter = "tumu" | "onu" | "arkasi";

export interface CreditParams {
  sort: SortField;
  dir: SortDir;
  role: RoleFilter;
  genreId: number | null;
}

export const DEFAULT_PARAMS: CreditParams = {
  sort: "yil",
  dir: "azalan",
  role: "tumu",
  genreId: null,
};

const SORT_FIELDS: readonly SortField[] = ["ad", "yil", "yas", "puan", "karakter"];

/** Ham URL parametrelerini güvenli CreditParams'a çevirir; bilinmeyenler varsayılana döner. */
export function parseCreditParams(
  params: Record<string, string | undefined>
): CreditParams {
  const sort = SORT_FIELDS.includes(params.sirala as SortField)
    ? (params.sirala as SortField)
    : DEFAULT_PARAMS.sort;
  const dir = params.yon === "artan" ? "artan" : params.yon === "azalan" ? "azalan" : DEFAULT_PARAMS.dir;
  const role = params.rol === "onu" ? "onu" : params.rol === "arkasi" ? "arkasi" : "tumu";
  const genreId = /^\d+$/.test(params.tur ?? "") ? Number(params.tur) : null;
  return { sort, dir, role, genreId };
}

/** Verilen parametrelerle filtre sayfası URL'i üretir. */
export function buildCreditsUrl(
  personId: number,
  params: CreditParams
): string {
  const search = new URLSearchParams();
  if (params.sort !== DEFAULT_PARAMS.sort) search.set("sirala", params.sort);
  if (params.dir !== DEFAULT_PARAMS.dir) search.set("yon", params.dir);
  if (params.role !== "tumu") search.set("rol", params.role);
  if (params.genreId) search.set("tur", String(params.genreId));
  const qs = search.toString();
  return `/person/${personId}/filmler${qs ? `?${qs}` : ""}`;
}

/** Rol filtresini uygular: kamera önü / arkası / tümü. */
function filterByRole(credits: PersonCredit[], role: RoleFilter): PersonCredit[] {
  if (role === "onu") return credits.filter((c) => c.kind !== "crew");
  if (role === "arkasi") return credits.filter((c) => c.kind !== "cast");
  return credits;
}

/** Metin karşılaştırması: Türkçe harf sırasına duyarlı. */
function compareTr(a: string, b: string): number {
  return a.localeCompare(b, "tr", { sensitivity: "base" });
}

/** Tek alanın sıralama anahtarını döndürür; eksik değerler her zaman sona gider. */
function sortKey(credit: PersonCredit, sort: SortField, birthday?: string | null): {
  text: string;
  num: number | null;
} {
  switch (sort) {
    case "ad":
      return { text: credit.title.toLocaleLowerCase("tr"), num: null };
    case "yil":
      return { text: "", num: yearOfCredit(credit) };
    case "yas":
      return { text: "", num: ageInYear(birthday, yearOfCredit(credit)) };
    case "puan":
      return { text: "", num: credit.rating ?? null };
    case "karakter":
      return { text: (credit.character ?? "").toLocaleLowerCase("tr"), num: null };
  }
}

/** Parametrelere göre kredileri filtreler ve sıralar. */
export function filterAndSortCredits(
  credits: PersonCredit[],
  params: CreditParams,
  birthday?: string | null
): PersonCredit[] {
  const filtered = params.genreId
    ? filterByRole(credits, params.role).filter((c) => c.genreIds.includes(params.genreId!))
    : filterByRole(credits, params.role);

  const asc = params.dir === "artan";
  return [...filtered].sort((a, b) => {
    const ka = sortKey(a, params.sort, birthday);
    const kb = sortKey(b, params.sort, birthday);

    if (ka.num !== null && kb.num !== null && ka.num !== kb.num) {
      return asc ? ka.num - kb.num : kb.num - ka.num;
    }
    if (ka.num === null !== (kb.num === null)) return ka.num === null ? 1 : -1;
    if (ka.text !== kb.text) return asc ? compareTr(ka.text, kb.text) : compareTr(kb.text, ka.text);
    // Eşitlikte ikincil anahtar: yeni yapım önce (kararlı liste için).
    const ya = yearOfCredit(a) ?? 0;
    const yb = yearOfCredit(b) ?? 0;
    return yb - ya;
  });
}

/** Kredilerde geçen türlerin id → etiket listesi (ada göre sıralı). */
export function availableGenres(credits: PersonCredit[]): { id: number; label: string }[] {
  const ids = new Set<number>();
  for (const credit of credits) {
    for (const genreId of credit.genreIds) ids.add(genreId);
  }
  return [...ids]
    .map((id) => ({ id, label: genreLabel(id) }))
    .sort((a, b) => compareTr(a.label, b.label));
}

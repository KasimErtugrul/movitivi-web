// Topluluk modülü ortak yardımcıları (sunucu + istemci güvenli).

/** 1234 → "1,2b"; 137 → "137" (Kartlardaki kısa sayılar). */
export function compactNumber(n: number | null | undefined): string {
  const value = n ?? 0;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")}m`;
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "").replace(".", ",")}b`;
  return String(value);
}

export function formatDateTr(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export function relativeTimeTr(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return null;
  const diff = Date.now() - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "az önce";
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} gün önce`;
  return formatDateTr(iso);
}

/** Kullanıcı adı; display_name boşsa username göster (KVKK: gerçek ad gösterilmez). */
export function displayNameOf(username: string | null, display: string | null): string {
  return display?.trim() || username || "Silinmiş kullanıcı";
}

/**
 * avatar_url kullanıcı girdisidir: sadece https kabul edilir.
 * javascript:, data:, // vb. şemalar reddedilir → next/image güvenli olur.
 */
export function safeAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (!/^https:\/\/[^\s]+\.[^\s]+/.test(url)) return null;
  return url;
}

/** Kullanıcının kartlarda gösterilecek baş harfi. */
export function avatarFallbackLetter(username: string | null, display: string | null): string {
  return displayNameOf(username, display).charAt(0).toLocaleUpperCase("tr-TR");
}

export function detailPathOf(mediaType: string, tmdbId: number): string {
  return mediaType === "tv" ? `/tv/${tmdbId}` : `/movie/${tmdbId}`;
}

export const mediaTypeLabel = (t: string) => (t === "tv" ? "Dizi" : "Film");

// --- KVKK onay sürümleri (kodda tutulur; hukuk metni güncellenirse yükselt) ---
export const CONSENT_PRIVACY_VERSION = "2026-12-v1";
export const CONSENT_TERMS_VERSION = "2026-12-v1";
export const CONSENT_MARKETING_VERSION = "2026-12-v1";

export const REPORT_REASONS: { value: string; label: string }[] = [
  { value: "spam", label: "Spam / reklam" },
  { value: "hakaret", label: "Hakaret / taciz" },
  { value: "kisisel_veri", label: "Kişisel veri paylaşımı" },
  { value: "telif", label: "Telif ihlali" },
  { value: "diger", label: "Diğer" },
];

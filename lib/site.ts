// Siteye özel temel sabitler: herkese açık adres + mutlak URL yardımcısı.
// NEXT_PUBLIC_SITE_URL tanımlıysa onu kullan; Vercel alan adına düş.

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
  "https://movitivi-web.vercel.app";

/** Göreceli path'i mutlak adrese çevirir: /movie/550 → https://.../movie/550 */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

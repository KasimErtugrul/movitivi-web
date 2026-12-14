import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { CastMember, ImageAsset, VideoResult } from "@/lib/tmdb/detail-types";

const KEY_JOBS = [
  "Creator",
  "Director",
  "Screenplay",
  "Writer",
  "Director of Photography",
  "Original Music Composer",
];

export function youtubeVideos(videos?: VideoResult[]): VideoResult[] {
  return (videos ?? []).filter((v) => v.site === "YouTube" && v.key);
}

export function pickBestTrailer(videos?: VideoResult[]): VideoResult | null {
  const yt = youtubeVideos(videos);
  if (yt.length === 0) return null;
  return (
    yt.find((v) => v.type === "Trailer" && v.official) ||
    yt.find((v) => v.type === "Trailer") ||
    yt.find((v) => v.type === "Teaser") ||
    yt[0]
  );
}

export function pickLogoUrl(logos?: ImageAsset[]): string | null {
  const asset = logos?.find((l) => l.iso_639_1 === "en") || logos?.[0];
  return asset ? getTmdbImageUrl(asset.file_path, "w500") : null;
}

export function pickKeyCrew(crew?: CastMember[], limit = 6): CastMember[] {
  return (crew ?? [])
    .filter((c) => c.job && KEY_JOBS.includes(c.job))
    .slice(0, limit);
}

/** Puan halkası (SVG) için dash değerleri. */
export function scoreRing(score: number, radius = 22) {
  const percent = Math.min(100, Math.max(0, Math.round(score * 10)));
  const circumference = 2 * Math.PI * radius;
  return {
    circumference,
    dashOffset: circumference - (percent / 100) * circumference,
  };
}

/** Bütçe / hasılat çubuğu için yüzde. */
export function revenueShare(budget?: number, revenue?: number): number {
  if (!budget || !revenue || budget <= 0) return 50;
  return Math.min(100, Math.round((revenue / (budget + revenue)) * 100));
}

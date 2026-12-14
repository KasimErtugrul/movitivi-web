import { assertNumericId, fetchTmdb } from "./client";
import type {
  MovieDetailModel,
  TvDetailRaw,
  Videos,
} from "./detail-types";

const APPEND =
  "credits,external_ids,images,keywords,recommendations,similar,videos,watch/providers";
const MEDIA_LANGS =
  "include_image_language=tr,en,null&include_video_language=tr,en,null";

function detailEndpoint(kind: "movie" | "tv", id: string): string {
  return `/${kind}/${assertNumericId(id)}?append_to_response=${encodeURIComponent(APPEND)}&${MEDIA_LANGS}`;
}

// Türkçe yanıtta fragman/video gelmezse İngilizce videolardan tamamlarız.
async function withEnglishVideoFallback<T extends MovieDetailModel>(
  detail: T,
  kind: "movie" | "tv"
): Promise<T> {
  if (detail.videos?.results?.length) return detail;
  try {
    const en = await fetchTmdb<Videos>(`/${kind}/${detail.id}/videos`, {
      language: "en-US",
    });
    return { ...detail, videos: en };
  } catch {
    return detail; // fragman yoksa sayfa yine de açılsın
  }
}

export async function getMovieFullDetail(id: string): Promise<MovieDetailModel> {
  const detail = await fetchTmdb<MovieDetailModel>(detailEndpoint("movie", id));
  return withEnglishVideoFallback(detail, "movie");
}

function normalizeTv(raw: TvDetailRaw): MovieDetailModel {
  const creators = (raw.created_by ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    profile_path: c.profile_path,
    job: "Creator",
  }));

  return {
    ...raw,
    title: raw.name,
    original_title: raw.original_name,
    release_date: raw.first_air_date,
    runtime: raw.episode_run_time?.[0],
    // Dizi yanıtında anahtar kelimeler `results` altında gelir.
    keywords: { keywords: raw.keywords?.results ?? [] },
    credits: {
      cast: raw.credits?.cast ?? [],
      crew: [...creators, ...(raw.credits?.crew ?? [])],
    },
  };
}

export async function getTvFullDetail(id: string): Promise<MovieDetailModel> {
  const raw = await fetchTmdb<TvDetailRaw>(detailEndpoint("tv", id));
  return withEnglishVideoFallback(normalizeTv(raw), "tv");
}

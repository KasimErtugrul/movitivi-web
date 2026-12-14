import { assertNumericId, fetchTmdb } from "./client";
import type { Videos } from "./detail-types";
import type { TvDetailModel } from "./tv-types";

const TV_APPEND =
  "credits,external_ids,images,keywords,recommendations,similar,videos,watch/providers";
const MEDIA_LANGS =
  "include_image_language=tr,en,null&include_video_language=tr,en,null";

function tvEndpoint(id: string): string {
  return `/tv/${assertNumericId(id)}?append_to_response=${encodeURIComponent(TV_APPEND)}&${MEDIA_LANGS}`;
}

// Türkçe yanıt fragman/video getirmezse İngilizce videolarla tamamlarız.
async function withEnglishVideoFallback(
  detail: TvDetailModel
): Promise<TvDetailModel> {
  if (detail.videos?.results?.length) return detail;
  try {
    const en = await fetchTmdb<Videos>(`/tv/${detail.id}/videos`, {
      language: "en-US",
    });
    return { ...detail, videos: en };
  } catch {
    return detail; // fragman yoksa sayfa yine de açılsın
  }
}

/** Dizi detayını TV alan adlarıyla (normalize etmeden) getirir. */
export async function getTvDetail(id: string): Promise<TvDetailModel> {
  const raw = await fetchTmdb<TvDetailModel>(tvEndpoint(id));
  return withEnglishVideoFallback(raw);
}

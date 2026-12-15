import { assertNumericId, fetchTmdb } from "./client";
import type { TvLiteModel, TvSeasonDetailModel } from "./season-types";

const APPEND = "external_ids,images,videos";

/** Sezon sayfasındaki "dizine dön" başlığı için hafif dizi bilgisi. */
export async function getTvLite(id: string): Promise<TvLiteModel> {
  return fetchTmdb<TvLiteModel>(`/tv/${assertNumericId(id)}`);
}

/** Sezon detayı: bölümler, künyeler, galeri ve videolar. */
export async function getSeasonDetail(
  showId: string,
  seasonNumber: string
): Promise<TvSeasonDetailModel> {
  const season = assertNumericId(seasonNumber);
  return fetchTmdb<TvSeasonDetailModel>(
    `/tv/${assertNumericId(showId)}/season/${season}?append_to_response=${APPEND}&include_image_language=tr,en,null`
  );
}

import { assertNumericId, fetchTmdb } from "./client";
import type { TvEpisodeDetailModel } from "./episode-types";

const APPEND = "credits,external_ids,images,videos";

/** Bölüm detayı: künye, kadro, ekip, sahne görselleri ve videolar. */
export async function getEpisodeDetail(
  showId: string,
  seasonNumber: string,
  episodeNumber: string
): Promise<TvEpisodeDetailModel> {
  const season = assertNumericId(seasonNumber);
  const episode = assertNumericId(episodeNumber);
  return fetchTmdb<TvEpisodeDetailModel>(
    `/tv/${assertNumericId(showId)}/season/${season}/episode/${episode}?append_to_response=${APPEND}&include_image_language=tr,en,null`
  );
}

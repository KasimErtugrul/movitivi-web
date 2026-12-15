import { assertNumericId, fetchTmdb } from "./client";
import type { CollectionModel } from "./collection-types";

/** Koleksiyon detayı: ad, açıklama, serideki filmler (parts) ve galeri görselleri. */
export async function getCollection(id: string): Promise<CollectionModel> {
  return fetchTmdb<CollectionModel>(
    `/collection/${assertNumericId(id)}?append_to_response=images&include_image_language=tr,en,null`
  );
}

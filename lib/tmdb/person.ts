import { assertNumericId, fetchTmdb } from "./client";
import type { PersonModel } from "./person-types";

/** Kişi detayı: biyografi, birleşik krediler ve profil fotoğrafları. */
export async function getPerson(id: string): Promise<PersonModel> {
  return fetchTmdb<PersonModel>(
    `/person/${assertNumericId(id)}?append_to_response=combined_credits,external_ids,images&include_image_language=tr,en,null`
  );
}

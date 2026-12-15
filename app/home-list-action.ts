"use server";

import { getHomeListDef, getHomeListItems } from "@/lib/home-lists";
import type { MediaItem } from "@/lib/tmdb/types";

export interface HomeListResult {
  ok: boolean;
  results?: MediaItem[];
  error?: string;
}

/**
 * Ana sayfa şeridi verisi; HomeSection (istemci) doğrudan çağırır.
 * Hata mesajı kaybolmasın diye istisna fırlatmak yerine sonuç nesnesi döner.
 */
export async function fetchHomeList(
  id: string,
  page: number
): Promise<HomeListResult> {
  if (!getHomeListDef(id)) {
    return { ok: false, error: `Bilinmeyen liste kimliği: ${id}` };
  }

  try {
    const results = await getHomeListItems(id, page);
    return { ok: true, results };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Liste yüklenirken hata oluştu.",
    };
  }
}

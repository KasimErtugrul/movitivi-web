"use server";

import { getHomeListDef, getHomeListItems } from "@/lib/home-lists";
import type { HomeListPage } from "@/lib/home-list-types";

export interface HomeListResult {
  ok: boolean;
  /** Sayfalı liste verisi; başarılı isteklerde dolu gelir. */
  data?: HomeListPage;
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
    const data = await getHomeListItems(id, page);
    return { ok: true, data };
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

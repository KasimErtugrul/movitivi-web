import { assertNumericId, fetchTmdb } from "./client";

export interface CompanyModel {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

/** Şirketin kendi bilgisi (/liste/company-{id}-movie|tv başlığında kullanılır). */
export async function getCompany(id: string): Promise<CompanyModel> {
  return fetchTmdb<CompanyModel>(`/company/${assertNumericId(id)}`);
}

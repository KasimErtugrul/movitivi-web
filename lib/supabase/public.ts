// Herkese açık, önbeklenebilir (ISR) okumalar için çerezsiz düz client.
// cookies() kullanan server client sayfayı dinamikleştirir; ana sayfa/listeler
// ISR'den faydalanmak için BU istemciyi kullanır. Hiçbir yazma işlemi buradan yapılmaz.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Anahtar yoksa null döner; çağıran taraf boş veri gösterir (build'de hata olmasın). */
export function createSupabasePublicClient() {
  if (!URL || !KEY) return null;
  return createClient<Database>(URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const SUPABASE_READY = Boolean(URL && KEY);

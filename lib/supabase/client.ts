"use client";

// Tarayıcı etkileşimleri (beğeni, form, oturum dinleme) için cookie'li browser client.
// Ortam değişkenleri tanımlı değilse (ör. anahtar henüz girilmedi) placeholder değerlerle
// oluşturulur; ağ çağrıları başarısız olur ama uygulama çökmez. Tanımlıysa gerçek değerler
// kullanılır. Yan etki: placeholder URL'ye istek atılmaması için bileşenler SUPABASE_READY
// guard'ını kullanır.
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/supabase";

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "placeholder-anon-key";
  return createBrowserClient<Database>(url, key);
}

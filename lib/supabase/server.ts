// Supabase istemcileri — üç ayrı nokta: server (cookie'li), browser, public (çerezsiz).

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database, ProfileRow } from "@/types/supabase";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Action / Route Handler dışındaki çağrılarda set hatası normaldir.
          }
        },
      },
    }
  );
}

/** Sunucuda oturumlu kullanıcıyı doğrulama — GÜVENLİK KURALI: getSession() kullanma. */
export async function getServerUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Sunucuda oturumlu kullanıcının profili (null olabilir). */
export async function getServerProfile() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  return { user, profile: profile as ProfileRow | null };
}

export async function isAdmin(): Promise<boolean> {
  const { profile } = await getServerProfile();
  return profile?.role === "admin";
}

// Profil güncelleme, KVKK onayları, veri indirme ve hesap silme.
"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, getServerUser } from "@/lib/supabase/server";
import { mapSupabaseError } from "@/lib/supabase/errors";
import { type ActionResult } from "./titles";
import {
  CONSENT_MARKETING_VERSION,
  CONSENT_PRIVACY_VERSION,
  CONSENT_TERMS_VERSION,
} from "@/lib/community/format";

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Giriş gerekli." };

  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const avatarUrl = String(formData.get("avatar_url") ?? "").trim();
  const showActivity = formData.get("show_activity") === "on";

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return { ok: false, message: "Kullanıcı adı 3-20 karakter, sadece a-z, 0-9 ve _ olabilir." };
  }
  if (displayName.length > 50) {
    return { ok: false, message: "Görünen ad en fazla 50 karakter olabilir." };
  }
  // KVKK + güvenlik: sadece https kabul edilir.
  if (avatarUrl && !/^https:\/\/[^\s]+$/.test(avatarUrl)) {
    return { ok: false, message: "Avatar adresi https:// ile başlamalı." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      username,
      display_name: displayName || null,
      avatar_url: avatarUrl || null,
      show_activity: showActivity,
    })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Bu kullanıcı adı başka bir üyeye ait." };
    }
    return { ok: false, message: mapSupabaseError(error) };
  }
  revalidatePath("/ayarlar");
  revalidatePath(`/profil/${username}`);
  return { ok: true, message: "Profilin güncellendi." };
}

export async function recordConsentAction(
  type: "privacy_notice" | "terms" | "marketing",
  accepted: boolean
): Promise<ActionResult> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Giriş gerekli." };
  const versions = {
    privacy_notice: CONSENT_PRIVACY_VERSION,
    terms: CONSENT_TERMS_VERSION,
    marketing: CONSENT_MARKETING_VERSION,
  } as const;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("record_consent", {
    p_type: type,
    p_version: versions[type],
    p_accepted: accepted,
  });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  return { ok: true, message: accepted ? "Onay kaydedildi." : "Onay geri çekildi." };
}

/** Verilerimi indir: RPC sonucunu JSON döker (Ayarlar'da blob olarak indirilir). */
export async function exportMyDataAction(): Promise<ActionResult<unknown>> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Giriş gerekli." };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("export_my_data");
  if (error) return { ok: false, message: mapSupabaseError(error) };
  return { ok: true, data };
}

/** Hesap silme: iki aşamalı onay istemcide; burada tek çağrı + signOut + redirect. */
export async function deleteMyAccountAction(): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false, message: mapSupabaseError(error) };
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  return { ok: true };
}

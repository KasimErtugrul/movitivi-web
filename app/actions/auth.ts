"use server";

// Kimlik doğrulama Server Action'ları. Şema değişmez; auth.users Supabase'de yönetilir.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapSupabaseError } from "@/lib/supabase/errors";
import { safeNext } from "@/lib/safe-next";
import { SITE_URL } from "@/lib/site";
import {
  CONSENT_MARKETING_VERSION,
  CONSENT_PRIVACY_VERSION,
  CONSENT_TERMS_VERSION,
} from "@/lib/community/format";

export interface AuthResult {
  ok: boolean;
  message?: string;
  needsEmailConfirm?: boolean;
  /** Başarıda istemci bu yola TAM sayfa geçişi yapar (menü/onay kapısı yeni oturumu görsün). */
  redirectTo?: string;
}

async function requestOrigin(): Promise<string> {
  // Canlıda (Vercel production) e-posta/OAuth dönüş adresi her zaman sitenin gerçek adresi olsun;
  // böylece Supabase "Redirect URLs" listesindeki kayıtla birebir eşleşir.
  if (process.env.VERCEL_ENV === "production") return SITE_URL;
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${proto}://${host}`;
}

// eslint-disable-next-line complexity -- kayıt akışı (KVKK onayları + doğrulamalar) bilinçli tek yerde
export async function signUpAction(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Geçerli bir e-posta adresi gir." };
  }
  if (password.length < 8) {
    return { ok: false, message: "Şifre en az 8 karakter olmalı." };
  }
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return { ok: false, message: "Kullanıcı adı 3-20 karakter, sadece a-z, 0-9 ve _ olabilir." };
  }

  // KVKK: onay kutuları boş gelirse kayıt OLUNAMAZ; pazarlama isteğe bağlıdır.
  const acceptedPrivacy = formData.get("consent_privacy") === "on";
  const acceptedTerms = formData.get("consent_terms") === "on";
  if (!acceptedPrivacy || !acceptedTerms) {
    return {
      ok: false,
      message: "Devam etmek için Aydınlatma Metni'ni okuduğunu ve Kullanım Koşulları'nı kabul ettiğini onayla.",
    };
  }
  const acceptedMarketing = formData.get("consent_marketing") === "on";

  const supabase = await createSupabaseServerClient();

  // Kullanıcı adı müsait mi? (profiller herkese açık okunur; trigger yine de çakışmayı güvenceye alır.)
  const { data: taken } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (taken) return { ok: false, message: "Bu kullanıcı adı alınmış, başka bir tane dene." };

  // Kullanıcı adını meta alanlara yaz; trigger profili üretirken kullanır.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
      emailRedirectTo: `${await requestOrigin()}/auth/callback`,
    },
  });

  if (error) {
    if (/already|registered/i.test(error.message)) {
      return { ok: false, message: "Bu e-posta ile bir hesap zaten var. Giriş yapmayı dene." };
    }
    return { ok: false, message: mapSupabaseError(error) };
  }

  // E-posta doğrulaması açıkken mevcut bir adresle kayıt hata vermez; identities boş döner.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { ok: false, message: "Bu e-posta ile bir hesap zaten var. Giriş yapmayı dene." };
  }

  // Onaylar kayda değer (e-posta doğrulaması kapalıysa zaten oturum açılmıştır;
  // açıksa kayıt "onay kapısı" ile ilk girişte alınır — çifte güvence).
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.rpc("record_consent", {
        p_type: "privacy_notice",
        p_version: CONSENT_PRIVACY_VERSION,
        p_accepted: true,
      });
      await supabase.rpc("record_consent", {
        p_type: "terms",
        p_version: CONSENT_TERMS_VERSION,
        p_accepted: true,
      });
      if (acceptedMarketing) {
        await supabase.rpc("record_consent", {
          p_type: "marketing",
          p_version: CONSENT_MARKETING_VERSION,
          p_accepted: true,
        });
      }
    }
  } catch {
    // onay kaydı başarısızsa kayıt akışı bozulmaz; onay kapısı ilk girişte tekrar sorar
  }

  if (data.session) {
    revalidatePath("/", "layout");
    return { ok: true, redirectTo: "/" };
  }
  return { ok: true, needsEmailConfirm: true };
}

export async function signInAction(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "E-posta ve şifre gerekli." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (/not confirmed/i.test(error.message)) {
      return {
        ok: false,
        message: "E-posta adresin doğrulanmamış. Lütfen kutundaki doğrulama bağlantısına tıkla.",
      };
    }
    return { ok: false, message: "E-posta veya şifre hatalı." };
  }

  revalidatePath("/", "layout");
  return { ok: true, redirectTo: safeNext(formData.get("next")) };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
}

export async function requestPasswordResetAction(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { ok: false, message: "E-posta adresi gerekli." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await requestOrigin()}/auth/callback?next=/sifre-sifirla`,
  });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  return { ok: true };
}

export async function updatePasswordAction(formData: FormData): Promise<AuthResult> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { ok: false, message: "Şifre en az 8 karakter olmalı." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Google OAuth — sunucudan sağlayıcı URL'sine yönlendir. */
export async function signInWithGoogleAction(formData: FormData): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();
  const next = safeNext(formData.get("next"));
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await requestOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error || !data.url) return { ok: false, message: "Google ile giriş başlatılamadı." };
  redirect(data.url);
}

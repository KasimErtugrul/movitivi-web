// E-posta bağlantıları (kayıt doğrulama, şifre sıfırlama) için token_hash doğrulaması.
// PKCE "code" akışının aksine bağlantı başka tarayıcı/cihazda açılsa da çalışır.
// Supabase e-posta şablonları bu adrese işaret eder:
//   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
//   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

const VALID_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "invite", "magiclink", "email_change"];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const type = VALID_TYPES.find((t) => t === rawType);
  const next = safeNext(searchParams.get("next"), type === "recovery" ? "/sifre-sifirla" : "/");

  if (tokenHash && type) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/giris?hata=dogrulama`);
}

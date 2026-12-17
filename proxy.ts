import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Next 16'da middleware yerine proxy.ts kullanılıyor.
// Her istekte oturumu yeniler; oturum gerektiren sayfaları girişe yönlendirir.
// (Asıl yetki denetimi Server Action'larda ve Supabase RLS'tedir.)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const PROTECTED = ["/ayarlar", "/tavsiyelerim", "/sifre-sifirla"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!SUPABASE_URL || !SUPABASE_KEY) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    const { pathname } = request.nextUrl;
    // Ağ hatasında kullanıcıyı atma; yalnızca oturum gerçekten yoksa yönlendir.
    const signedOut = !user && (!error || (error.status ?? 500) < 500);
    if (signedOut && PROTECTED.includes(pathname)) {
      const url = new URL("/giris", request.url);
      url.searchParams.set("next", pathname);
      const redirectResponse = NextResponse.redirect(url);
      response.cookies.getAll().forEach((c) => redirectResponse.cookies.set(c));
      return redirectResponse;
    }
  } catch {
    // proxy'de hata yutulur; oturum yoksa sayfalar zaten anonim çalışır.
  }

  return response;
}

export const config = {
  matcher: [
    // _next/static, _next/image, favicon ve TMDB benzeri statik dosyaları atla
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

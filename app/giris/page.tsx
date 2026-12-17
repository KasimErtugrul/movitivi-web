import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = { title: "Giriş Yap" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ hata?: string; next?: string }>;
}) {
  const params = await searchParams;
  if (await getServerUser()) redirect(safeNext(params.next));

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#070709] px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-black">Tekrar Hoş Geldin</h1>
          <p className="text-sm text-zinc-400">Giriş yap, kaldığın yerden devam et.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
          <SignInForm confirmError={params.hata === "dogrulama"} next={params.next} />
        </div>
        <div className="flex items-center justify-between text-sm">
          <Link href="/sifremi-unuttum" className="text-zinc-400 hover:text-amber-300">
            Şifremi unuttum
          </Link>
          <Link href="/kayit" className="font-semibold text-amber-300 hover:underline">
            Hesabın yok mu? Üye ol
          </Link>
        </div>
      </div>
    </main>
  );
}

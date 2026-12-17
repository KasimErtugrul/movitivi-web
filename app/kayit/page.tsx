import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/supabase/server";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata = { title: "Üye Ol" };

export default async function SignUpPage() {
  if (await getServerUser()) redirect("/");
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#070709] px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-black">MoviTivi&apos;ye Katıl</h1>
          <p className="text-sm text-zinc-400">
            Yorum yap, tavsiye gönder, izlediklerini kaydet.
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
          <SignUpForm />
        </div>
        <p className="text-center text-sm text-zinc-400">
          Hesabın var mı?{" "}
          <Link href="/giris" className="font-semibold text-amber-300 hover:underline">
            Giriş yap
          </Link>
        </p>
      </div>
    </main>
  );
}

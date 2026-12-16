// Markalı 404: kullanıcıya çıkış yolları sunar, arama motorlarına noindex.
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sayfa bulunamadı",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#070709] px-4 text-center text-zinc-100">
      <p className="text-6xl font-black text-amber-400">404</p>
      <h1 className="mt-4 text-2xl font-bold text-white">
        Aradığınız sayfa bulunamadı
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        Sayfa kaldırılmış ya da adres yanlış yazılmış olabilir. Aşağıdaki
        bağlantılarla keşfetmeye devam edebilirsiniz.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-300"
        >
          Ana sayfaya dön
        </Link>
        <Link
          href="/search"
          className="rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-zinc-200 transition hover:border-amber-300 hover:text-amber-300"
        >
          İçerik ara
        </Link>
      </div>
    </main>
  );
}

import { ListAllClient } from "@/components/list/ListAllClient";
import type { HomeSectionDef } from "@/lib/home-list-types";
import { getHomeListDef, getHomeListItems } from "@/lib/home-lists";
import { SITE_NAME, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ListPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ListPageProps): Promise<Metadata> {
  const { id } = await params;
  const def = getHomeListDef(id);
  if (!def) {
    return buildPageMetadata({
      title: "Liste bulunamadı",
      description: `Aradığınız liste ${SITE_NAME}'de bulunamadı.`,
      path: `/liste/${id}`,
    });
  }
  return buildPageMetadata({
    title: `${def.title} — ${def.eyebrow}`,
    description: `${def.eyebrow}: ${def.title} listesinin tamamı ${SITE_NAME}'de — puanlar, özetler ve sonsuz kaydırma ile keşfedin.`,
    path: `/liste/${def.id}`,
  });
}

/** Ana sayfa şeritlerinin tam listesi: /liste/popular-movies gibi. */
export default async function ListPage({ params }: ListPageProps) {
  const { id } = await params;
  const def = getHomeListDef(id);
  if (!def) notFound();

  const section: HomeSectionDef = {
    id: def.id,
    eyebrow: def.eyebrow,
    title: def.title,
    mediaType: def.mediaType,
    tabs: def.tabs ?? (def.tab ? [def.tab] : []),
    upcoming: def.upcoming,
  };

  // 1. sayfa sunucuda çekilir; düşerse istemci bileşen kendi yeniden dener.
  let initial = null;
  try {
    initial = await getHomeListItems(def.id, 1);
  } catch {
    // Sonsuz kaydırma bileşeni hata durumunu üstlenir.
  }

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-sm text-zinc-400 transition hover:text-amber-300"
        >
          ← Ana sayfa
        </Link>

        <div className="mt-4">
          <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">
            {def.eyebrow}
          </span>
          <h1 className="mt-1 text-3xl font-black text-white">{def.title}</h1>
        </div>

        <div className="mt-8">
          <ListAllClient def={section} initial={initial} />
        </div>
      </div>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">
        Veri kaynağı:{" "}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="transition hover:text-amber-300"
        >
          TMDB
        </a>{" "}
        — Bu site TMDB API hizmetini kullanır ancak TMDB tarafından onaylanmamıştır
        veya sertifikalanmamıştır.
      </footer>
    </main>
  );
}

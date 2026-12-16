import { ListAllClient } from "@/components/list/ListAllClient";
import type { HomeListDef, HomeSectionDef } from "@/lib/home-list-types";
import { tabsOf } from "@/lib/home-list-types";
import { getHomeListDef, getHomeListItems, parseKeywordListId } from "@/lib/home-lists";
import { getCompany, getKeyword } from "@/lib/tmdb";
import { parseCompanyListId } from "@/lib/home-lists";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ListPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Liste başlığını çözümler: kayıtlı listelerde tanım başlığı,
 * dinamik etiket (keyword-<id>-movie|tv) ve şirket (company-<id>-movie|tv)
 * listelerinde adıyla düzenlenir.
 */
async function listHeading(
  id: string
): Promise<{ def: HomeListDef; eyebrow: string; title: string } | null> {
  const def = getHomeListDef(id);
  if (!def) return null;

  const keyword = parseKeywordListId(id);
  if (keyword) {
    const kw = await getKeyword(keyword.keywordId).catch(() => null);
    const kind = keyword.mediaType === "tv" ? "Diziler" : "Filmler";
    return {
      def,
      eyebrow: "Etiket",
      title: kw ? `"${kw.name}" Etiketli ${kind}` : def.title,
    };
  }

  const company = parseCompanyListId(id);
  if (!company) return { def, eyebrow: def.eyebrow, title: def.title };

  const co = await getCompany(company.companyId).catch(() => null);
  return {
    def,
    eyebrow: "Yapım Şirketi",
    title: co ? `${co.name} Yapımları` : def.title,
  };
}

export async function generateMetadata({
  params,
}: ListPageProps): Promise<Metadata> {
  const { id } = await params;
  const heading = await listHeading(id);
  if (!heading) return { title: "Liste bulunamadı — MoviTivi" };
  // Layout başlık şablonu zaten "| MoviTivi" ekler; burada tekrarlanmaz.
  return {
    title: heading.title,
    description: `${heading.eyebrow}: ${heading.title} listesinin tamamı MoviTivi'de.`,
  };
}

/** Ana sayfa şeritlerinin ve etiket listelerinin tam listesi: /liste/popular-movies gibi. */
export default async function ListPage({ params }: ListPageProps) {
  const { id } = await params;
  const heading = await listHeading(id);
  if (!heading) notFound();
  const { def, eyebrow, title } = heading;

  const section: HomeSectionDef = {
    id: def.id,
    eyebrow,
    title,
    mediaType: def.mediaType,
    tabs: tabsOf(def),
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
            {eyebrow}
          </span>
          <h1 className="mt-1 text-3xl font-black text-white">{title}</h1>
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

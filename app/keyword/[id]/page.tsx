import { HomeRow } from "@/components/home/HomeRow";
import { JsonLd } from "@/components/seo/JsonLd";
import { getKeyword, getKeywordMovies, getKeywordTv } from "@/lib/tmdb";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface KeywordPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: KeywordPageProps): Promise<Metadata> {
  const { id } = await params;
  const keyword = await getKeyword(id).catch(() => null);
  if (!keyword) {
    return buildPageMetadata({
      title: "Etiket bulunamadı",
      description: "Aradığınız etiket MoviTivi'de bulunamadı.",
      path: `/keyword/${id}`,
    });
  }

  return buildPageMetadata({
    title: `#${keyword.name} — Etiketli Filmler ve Diziler`,
    description: `"${keyword.name}" etiketiyle işaretlenmiş filmler ve diziler MoviTivi'de: özetler, puanlar ve öneriler.`,
    path: `/keyword/${keyword.id}`,
  });
}

export default async function KeywordPage({ params }: KeywordPageProps) {
  const { id } = await params;

  const keyword = await getKeyword(id).catch(() => null);
  if (!keyword) notFound();

  const [movies, tvShows] = await Promise.all([getKeywordMovies(id), getKeywordTv(id)]);
  const hasResults = movies.length > 0 || tvShows.length > 0;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Ana Sayfa", path: "/" },
          { name: `#${keyword.name}`, path: `/keyword/${keyword.id}` },
        ])}
      />
      <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <span className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">
            Etiket
          </span>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">#{keyword.name}</h1>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {hasResults ? (
          <>
            <HomeRow
              eyebrow="Filmler"
              title={`"${keyword.name}" Etiketli Filmler`}
              items={movies}
            />
            <HomeRow
              eyebrow="Diziler"
              title={`"${keyword.name}" Etiketli Diziler`}
              items={tvShows}
              mediaType="tv"
            />
          </>
        ) : (
          <p className="py-10 text-center text-sm text-zinc-500">
            Bu etiketle eşleşen içerik bulunamadı.
          </p>
        )}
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
    </>
  );
}

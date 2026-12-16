import { HomeRow } from "@/components/home/HomeRow";
import { getKeyword, getKeywordMovies, getKeywordTv } from "@/lib/tmdb";
import { notFound } from "next/navigation";

interface KeywordPageProps {
  params: Promise<{ id: string }>;
}

export default async function KeywordPage({ params }: KeywordPageProps) {
  const { id } = await params;

  const keyword = await getKeyword(id).catch(() => null);
  if (!keyword) notFound();

  const [movies, tvShows] = await Promise.all([getKeywordMovies(id), getKeywordTv(id)]);
  const hasResults = movies.length > 0 || tvShows.length > 0;

  return (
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
              allHref={`/liste/keyword-${id}-movie`}
            />
            <HomeRow
              eyebrow="Diziler"
              title={`"${keyword.name}" Etiketli Diziler`}
              items={tvShows}
              mediaType="tv"
              allHref={`/liste/keyword-${id}-tv`}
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
  );
}

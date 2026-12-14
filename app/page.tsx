import {
  getPopularMovies,
  getPopularTv,
  getTmdbImageUrl,
  getTrendingAll,
  type MediaItem,
} from "@/lib/tmdb";
import Image from "next/image";
import Link from "next/link";

function MediaCard({ item }: { item: MediaItem }) {
  const title = item.title || item.name || "Başlıksız";
  const dateStr = item.release_date || item.first_air_date || "";
  const year = dateStr ? dateStr.slice(0, 4) : "";
  const mediaType = item.media_type === "tv" ? "tv" : "movie";
  const posterUrl = getTmdbImageUrl(item.poster_path, "w500");

  return (
    <Link
      href={`/${mediaType}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/80 transition hover:-translate-y-1 hover:border-zinc-600"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-800">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-xs text-zinc-400">
            Görsel Yok
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-zinc-100 group-hover:text-amber-400">
          {title}
        </h3>
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
          <span>{year || "—"}</span>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-medium text-amber-400">
            ★ {item.vote_average ? item.vote_average.toFixed(1) : "0.0"}
          </span>
        </div>
      </div>
    </Link>
  );
}

function MediaSection({ title, items }: { title: string; items: MediaItem[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {items.slice(0, 10).map((item) => (
          <MediaCard key={`${item.media_type ?? "item"}-${item.id}`} item={item} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [trending, popularMovies, popularTv] = await Promise.all([
    getTrendingAll("week"),
    getPopularMovies(),
    getPopularTv(),
  ]);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              MoviTivi
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Haftanın öne çıkanları, popüler filmler ve diziler.
            </p>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-amber-400 hover:text-zinc-950"
          >
            🔍 Ara
          </Link>
        </header>

        <MediaSection title="Haftanın Trendleri" items={trending} />
        <MediaSection title="Popüler Filmler" items={popularMovies} />
        <MediaSection title="Popüler Diziler" items={popularTv} />
      </div>
    </main>
  );
}

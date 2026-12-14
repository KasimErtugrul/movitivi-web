"use client";

import Link from "next/link";
import type { MultiSearchResponse, SearchType } from "@/lib/tmdb/types";
import { FilterTabs } from "./FilterTabs";
import { Pagination } from "./Pagination";
import { SearchResultCard } from "./ResultCards";
import { SearchForm } from "./SearchForm";
import { SearchSkeleton } from "./SearchSkeleton";
import { useSearch } from "./useSearch";

interface SearchClientProps {
  initialQuery: string;
  initialType: SearchType;
  initialData: MultiSearchResponse;
}

export function SearchClient(props: SearchClientProps) {
  const s = useSearch(props);
  const hasQuery = s.query.trim().length > 0;
  const noResults = !s.loading && hasQuery && s.data.results.length === 0 && !s.error;

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wider text-zinc-200 uppercase backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-300"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span>
            Ana Sayfa
          </Link>
          <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">
            MoviTivi Çoklu Arama
          </span>
        </div>

        <section className="animate-fade-up-1 mt-8 space-y-5">
          <div>
            <h1 className="bg-gradient-to-br from-white via-zinc-100 to-zinc-400 bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-5xl">
              Film, Dizi ve Oyuncu Ara
            </h1>
            <p className="mt-2 text-sm text-zinc-400 sm:text-base">
              TMDB veritabanında tek aramada filmleri, dizileri ve oyuncuları keşfet.
            </p>
          </div>

          <SearchForm query={s.query} onChange={s.changeQuery} onSubmit={s.submit} />

          {hasQuery && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
              <FilterTabs active={s.type} onChange={s.changeType} />
              <div className="text-xs text-zinc-400">
                {s.loading
                  ? "Aranıyor..."
                  : `Sayfa ${s.data.page} / ${Math.max(1, s.data.total_pages)} • Toplam ${s.data.total_results.toLocaleString("tr-TR")} sonuç`}
              </div>
            </div>
          )}
        </section>

        {s.error && (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
            {s.error}
          </div>
        )}

        {s.loading && <SearchSkeleton />}

        {!s.loading && s.data.results.length > 0 && (
          <section className="animate-fade-up-2 mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {s.data.results.map((item) => (
              <SearchResultCard key={`${item.media_type}-${item.id}`} item={item} />
            ))}
          </section>
        )}

        {noResults && (
          <div className="mt-12 rounded-3xl border border-white/10 bg-white/[0.02] p-10 text-center">
            <p className="text-base font-semibold text-zinc-200">
              “{s.query}” için sonuç bulunamadı.
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Farklı bir anahtar kelime deneyebilir veya &ldquo;Tümü&rdquo; sekmesine geçebilirsin.
            </p>
          </div>
        )}

        {!s.loading && (
          <Pagination page={s.data.page} totalPages={s.data.total_pages} onChange={s.goToPage} />
        )}
      </div>
    </main>
  );
}

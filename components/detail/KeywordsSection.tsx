import Link from "next/link";
import type { KeywordItem } from "@/lib/tmdb/detail-types";

export function KeywordsSection({ keywords }: { keywords?: KeywordItem[] }) {
  if (!keywords || keywords.length === 0) return null;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6">
      <div className="mb-3 text-xs font-bold tracking-widest text-zinc-400 uppercase">
        Temalar & Anahtar Kelimeler
      </div>
      <div className="flex flex-wrap gap-2">
        {keywords.map((kw) => (
          <Link
            key={kw.id}
            href={`/keyword/${kw.id}`}
            className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-300"
          >
            #{kw.name}
          </Link>
        ))}
      </div>
    </section>
  );
}

import { CreditsFilterBar } from "@/components/person/CreditsFilterBar";
import { PosterCard } from "@/components/ui/PosterCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { yearOf } from "@/lib/format";
import { careerYearRange, mergePersonCredits } from "@/lib/person";
import {
  DEFAULT_PARAMS,
  availableGenres,
  buildCreditsUrl,
  filterAndSortCredits,
  parseCreditParams,
} from "@/lib/person-filters";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import { getPerson } from "@/lib/tmdb";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface CreditsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function fetchPerson(id: string) {
  return getPerson(id).catch(() => null);
}

export async function generateMetadata({ params }: CreditsPageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await fetchPerson(id);
  if (!person) {
    return buildPageMetadata({
      title: "Filmografi bulunamadı",
      description: "Aradığınız kişinin filmografisi MoviTivi'de bulunamadı.",
      path: `/person/${id}/filmler`,
    });
  }
  return buildPageMetadata({
    title: `${person.name} — Tüm Filmografisi`,
    description: `${person.name}'in ${person.combined_credits ? "tüm film ve dizileri" : "yapımları"}: ada, yıla, puana ve türe göre filtreleyip sıralayın.`,
    path: `/person/${id}/filmler`,
    images: [person.profile_path ?? ""].filter(Boolean) as string[],
  });
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Filmografi sayfası: URL parametreleriyle filtrelenip sıralanır (sunucu tarafı). */
export default async function CreditsPage({ params, searchParams }: CreditsPageProps) {
  const { id } = await params;
  const person = await fetchPerson(id);
  if (!person) notFound();

  const credits = mergePersonCredits(
    person.combined_credits?.cast,
    person.combined_credits?.crew
  );
  const creditParams = parseCreditParams({
    sirala: firstValue((await searchParams).sirala),
    yon: firstValue((await searchParams).yon),
    rol: firstValue((await searchParams).rol),
    tur: firstValue((await searchParams).tur),
  });
  const list = filterAndSortCredits(credits, creditParams, person.birthday);
  const genres = availableGenres(credits);
  const range = careerYearRange(credits);

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Ana Sayfa", path: "/" },
          { name: person.name, path: `/person/${person.id}` },
          { name: "Filmografi", path: `/person/${person.id}/filmler` },
        ])}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href={`/person/${person.id}`} className="text-sm text-zinc-400 transition hover:text-amber-300">
          ← {person.name}
        </Link>

        <div className="animate-fade-up mt-4">
          <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">Filmografi</span>
          <h1 className="mt-1 text-3xl font-black text-white">{person.name} — Tüm Yapımlar</h1>
          <p className="mt-1 text-xs text-zinc-500">
            {credits.length} yapım{range ? ` · ${range}` : ""} · {list.length} sonuç listeleniyor
          </p>
        </div>

        <div className="mt-6">
          <CreditsFilterBar personId={person.id} params={creditParams} genres={genres} />
        </div>

        {list.length > 0 ? (
          <section className="animate-fade-up-1 mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {list.map((credit) => (
              <PosterCard
                key={`${credit.mediaType}-${credit.id}`}
                href={`/${credit.mediaType}/${credit.id}`}
                title={credit.title}
                year={yearOf(credit.date)}
                rating={credit.rating}
                posterUrl={getTmdbImageUrl(credit.posterPath, "w500")}
                badge={
                  credit.kind === "crew"
                    ? { label: "Ekip", className: "bg-zinc-500/90 text-zinc-950" }
                    : credit.mediaType === "tv"
                      ? { label: "Dizi", className: "bg-sky-400/90 text-zinc-950" }
                      : { label: "Film", className: "bg-amber-400/90 text-zinc-950" }
                }
              />
            ))}
          </section>
        ) : (
          <div className="animate-fade-up-1 mt-12 rounded-3xl border border-white/10 bg-white/[0.02] p-10 text-center">
            <p className="text-base font-semibold text-zinc-200">Bu filtreyle yapım bulunamadı.</p>
            <Link
              href={buildCreditsUrl(person.id, DEFAULT_PARAMS)}
              className="mt-3 inline-block rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-300"
            >
              Filtreleri temizle
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

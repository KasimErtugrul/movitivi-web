import { StatsExpert } from "@/components/person/StatsExpert";
import { StatsSimple } from "@/components/person/StatsSimple";
import { JsonLd } from "@/components/seo/JsonLd";
import { mergePersonCredits } from "@/lib/person";
import { computePersonStats } from "@/lib/person-stats";
import { getPerson } from "@/lib/tmdb";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface StatsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ seviye?: string }>;
}

async function fetchPerson(id: string) {
  return getPerson(id).catch(() => null);
}

// İstatistik sayfası yardımcı bir analiz görünümüdür: takip edilsin, indexlenmesin.
export async function generateMetadata({ params }: StatsPageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await fetchPerson(id);
  if (!person) {
    return buildPageMetadata({
      title: "İstatistik bulunamadı",
      description: "Aradığınız kişinin kariyer istatistikleri MoviTivi'de bulunamadı.",
      path: `/person/${id}/istatistik`,
    });
  }
  return buildPageMetadata({
    title: `${person.name} — Kariyer İstatistikleri`,
    description: `${person.name}'in kariyeri grafiklerle: yıllara göre üretim, tür dağılımı, puan trendi ve daha fazlası.`,
    path: `/person/${id}/istatistik`,
    noIndex: true,
  });
}

function LevelChip({ href, active, children }: { href: string; active: boolean; children: string }) {
  return (
    <Link
      href={href}
      className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
        active ? "bg-amber-400 text-zinc-950" : "bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}

/** Kariyer istatistikleri: basit ve uzman olmak üzere iki görünüm. */
export default async function StatsPage({ params, searchParams }: StatsPageProps) {
  const { id } = await params;
  const person = await fetchPerson(id);
  if (!person) notFound();

  const credits = mergePersonCredits(
    person.combined_credits?.cast,
    person.combined_credits?.crew
  );
  const stats = computePersonStats(credits, person.birthday);
  const expert = (await searchParams).seviye === "uzman";

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Ana Sayfa", path: "/" },
          { name: person.name, path: `/person/${person.id}` },
          { name: "İstatistik", path: `/person/${person.id}/istatistik` },
        ])}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href={`/person/${person.id}`} className="text-sm text-zinc-400 transition hover:text-amber-300">
          ← {person.name}
        </Link>

        <div className="animate-fade-up mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">Kariyer Analizi</span>
            <h1 className="mt-1 text-3xl font-black text-white">{person.name} — İstatistikler</h1>
            <p className="mt-1 text-xs text-zinc-500">
              {stats.total} yapım üzerinden hesaplanmıştır · veriler TMDB
            </p>
          </div>
          <div className="flex gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
            <LevelChip href={`/person/${person.id}/istatistik`} active={!expert}>
              Basit
            </LevelChip>
            <LevelChip href={`/person/${person.id}/istatistik?seviye=uzman`} active={expert}>
              Uzman
            </LevelChip>
          </div>
        </div>

        <div className="mt-8">
          {expert ? <StatsExpert stats={stats} /> : <StatsSimple stats={stats} credits={credits} />}
        </div>
      </div>
    </main>
  );
}

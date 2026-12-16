import { PersonBiography } from "@/components/person/PersonBiography";
import { PersonGallery } from "@/components/person/PersonGallery";
import { PersonHero } from "@/components/person/PersonHero";
import { PersonTimeline } from "@/components/person/PersonTimeline";
import { JsonLd } from "@/components/seo/JsonLd";
import { mergePersonCredits } from "@/lib/person";
import { getPerson } from "@/lib/tmdb";
import { breadcrumbJsonLd, buildPageMetadata, personJsonLd, truncate } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface PersonPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PersonPageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await getPerson(id).catch(() => null);
  if (!person) {
    return buildPageMetadata({
      title: "Kişi bulunamadı",
      description: "Aradığınız kişi MoviTivi'de bulunamadı.",
      path: `/person/${id}`,
    });
  }

  const description =
    truncate(person.biography, 160) ||
    `${person.name} — filmleri, dizileri, biyografisi ve galerisi MoviTivi'de.`;

  return buildPageMetadata({
    title: person.name,
    description,
    path: `/person/${person.id}`,
    images: [person.profile_path ?? ""].filter(Boolean) as string[],
    ogType: "profile",
  });
}

export default async function PersonPage({ params }: PersonPageProps) {
  const { id } = await params;

  const person = await getPerson(id).catch(() => null);
  if (!person) notFound();

  const credits = mergePersonCredits(
    person.combined_credits?.cast,
    person.combined_credits?.crew
  );

  return (
    <>
      <JsonLd
        data={[
          personJsonLd({
            id: person.id,
            name: person.name,
            biography: person.biography,
            profilePath: person.profile_path,
            birthday: person.birthday,
            deathday: person.deathday,
            placeOfBirth: person.place_of_birth,
            department: person.known_for_department,
            imdbId: person.imdb_id,
          }),
          breadcrumbJsonLd([
            { name: "Ana Sayfa", path: "/" },
            { name: person.name, path: `/person/${person.id}` },
          ]),
        ]}
      />
      <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
        <PersonHero person={person} />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        <PersonBiography biography={person.biography} />
        <PersonTimeline personId={person.id} credits={credits} birthday={person.birthday} />
        <PersonGallery profiles={person.images?.profiles} name={person.name} />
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

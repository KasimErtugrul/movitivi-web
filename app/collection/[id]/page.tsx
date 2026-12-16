import { CollectionGallery } from "@/components/collection/CollectionGallery";
import { CollectionHero } from "@/components/collection/CollectionHero";
import { CollectionParts } from "@/components/collection/CollectionParts";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCollection } from "@/lib/tmdb";
import { breadcrumbJsonLd, buildPageMetadata, truncate } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface CollectionPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { id } = await params;
  const collection = await getCollection(id).catch(() => null);
  if (!collection) {
    return buildPageMetadata({
      title: "Koleksiyon bulunamadı",
      description: "Aradığınız koleksiyon MoviTivi'de bulunamadı.",
      path: `/collection/${id}`,
    });
  }

  const description =
    truncate(collection.overview, 160) ||
    `${collection.name} koleksiyonundaki tüm filmler, sıralaması ve görselleri MoviTivi'de.`;

  return buildPageMetadata({
    title: `${collection.name} — Koleksiyon`,
    description,
    path: `/collection/${collection.id}`,
    images: [collection.backdrop_path ?? collection.poster_path ?? ""].filter(
      Boolean
    ) as string[],
  });
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { id } = await params;

  const collection = await getCollection(id).catch(() => null);
  if (!collection) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Ana Sayfa", path: "/" },
          { name: collection.name, path: `/collection/${collection.id}` },
        ])}
      />
      <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
        <CollectionHero collection={collection} />
        <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
          <CollectionParts parts={collection.parts} />
          <CollectionGallery images={collection.images} title={collection.name} />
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

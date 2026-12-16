import { SearchClient } from "@/components/search/SearchClient";
import {
  EMPTY_SEARCH_RESPONSE,
  parsePage,
  parseSearchType,
  searchMedia,
} from "@/lib/tmdb";
import { buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}

// Arama sonuç sayfaları ince/kopya içeriktir: takip edilsin ama indexlenmesin.
export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = (params.q ?? "").trim();

  return buildPageMetadata({
    title: q ? `"${q}" — Arama Sonuçları` : "Film ve Dizi Ara",
    description: q
      ? `"${q}" için film, dizi ve kişi arama sonuçları MoviTivi'de.`
      : "Film, dizi ve oyuncu araması yapın; sonuçları türlere ve sayfalara göre gezinin.",
    path: "/search",
    noIndex: true,
  });
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const type = parseSearchType(params.type);
  const page = parsePage(params.page);

  const initialData = q
    ? await searchMedia(q, page, type).catch(() => EMPTY_SEARCH_RESPONSE)
    : EMPTY_SEARCH_RESPONSE;

  return (
    <SearchClient
      initialQuery={q}
      initialType={type}
      initialData={initialData}
    />
  );
}

import { SearchClient } from "@/components/search/SearchClient";
import {
  EMPTY_SEARCH_RESPONSE,
  parsePage,
  parseSearchType,
  searchMedia,
} from "@/lib/tmdb";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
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

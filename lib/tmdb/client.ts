// TMDB ile konuşan TEK nokta. API anahtarı yalnızca burada okunur.
// TMDB_BASE_URL yalnızca yerel test/mock amaçlı override edilebilir.
const TMDB_BASE_URL =
  process.env.TMDB_BASE_URL?.trim().replace(/\/$/, "") ||
  "https://api.themoviedb.org/3";

interface FetchOptions {
  revalidate?: number;
  language?: string;
}

function buildAuth(): { headers: Record<string, string>; extraQuery: string } {
  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("TMDB_API_KEY ortam değişkeni tanımlı değil (.env.local).");
  }

  const headers: Record<string, string> = { Accept: "application/json" };

  // TMDB v4 Read Access Token genellikle JWT ("eyJ...") formatındadır.
  if (apiKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${apiKey}`;
    return { headers, extraQuery: "" };
  }

  return { headers, extraQuery: `&api_key=${encodeURIComponent(apiKey)}` };
}

export async function fetchTmdb<T>(
  endpoint: string,
  { revalidate = 3600, language = "tr-TR" }: FetchOptions = {}
): Promise<T> {
  const { headers, extraQuery } = buildAuth();
  const separator = endpoint.includes("?") ? "&" : "?";
  const url = `${TMDB_BASE_URL}${endpoint}${separator}language=${language}${extraQuery}`;

  const response = await fetch(url, { headers, next: { revalidate } });

  if (!response.ok) {
    throw new Error(`TMDB isteği başarısız (${response.status}): ${endpoint}`);
  }

  return response.json() as Promise<T>;
}

/** Path'e girecek id'lerin sadece rakam olmasını garanti eder (path injection önlemi). */
export function assertNumericId(id: string): string {
  if (!/^\d+$/.test(id)) {
    throw new Error(`Geçersiz id: ${id}`);
  }
  return id;
}

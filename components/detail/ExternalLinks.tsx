import type { MovieDetailModel } from "@/lib/tmdb/detail-types";

const BASE =
  "rounded-full border px-3 py-1.5 text-xs backdrop-blur-md transition";
const NEUTRAL = `${BASE} border-white/15 bg-white/5 text-zinc-300`;

// Sadece harici bağlantılar için gerekli alanlar istenir; film ve dizi modeli uyumlu olur.
type ExternalRefs = Pick<MovieDetailModel, "external_ids" | "imdb_id" | "homepage">;

interface LinkSpec {
  label: string;
  href: string;
  className: string;
}

function buildLinks(media: ExternalRefs): LinkSpec[] {
  const ext = media.external_ids;
  const imdbId = ext?.imdb_id || media.imdb_id;
  const links: (LinkSpec | null)[] = [
    imdbId
      ? {
          label: "IMDb",
          href: `https://www.imdb.com/title/${imdbId}`,
          className: `${BASE} border-amber-400/40 bg-amber-400/15 px-3.5 font-bold text-amber-300 hover:bg-amber-400 hover:text-zinc-950`,
        }
      : null,
    ext?.wikidata_id
      ? {
          label: "Wikidata",
          href: `https://www.wikidata.org/wiki/${ext.wikidata_id}`,
          className: `${NEUTRAL} hover:border-white/40 hover:text-white`,
        }
      : null,
    ext?.instagram_id
      ? {
          label: "Instagram",
          href: `https://instagram.com/${ext.instagram_id}`,
          className: `${NEUTRAL} hover:border-pink-400/50 hover:text-pink-300`,
        }
      : null,
    ext?.twitter_id
      ? {
          label: "X",
          href: `https://x.com/${ext.twitter_id}`,
          className: `${NEUTRAL} hover:border-sky-400/50 hover:text-sky-300`,
        }
      : null,
    media.homepage
      ? {
          label: "Resmi Site",
          href: media.homepage,
          className: `${NEUTRAL} hover:border-emerald-400/50 hover:text-emerald-300`,
        }
      : null,
  ];
  return links.filter((l): l is LinkSpec => l !== null);
}

// (ExternalRefs tanımı dosyanın başında)
export function ExternalLinks({ media }: { media: ExternalRefs }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {buildLinks(media).map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={link.className}
        >
          {link.label} ↗
        </a>
      ))}
    </div>
  );
}

import Image from "next/image";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type {
  WatchProviderCountry,
  WatchProviderItem,
  WatchProviders,
} from "@/lib/tmdb/detail-types";

// TMDB dökümanı: izleme sağlayıcı verisi JustWatch'tan gelir ve
// "you must attribute the source of the data as JustWatch" zorunluluğu vardır.
const JUSTWATCH_URL = "https://www.justwatch.com";

interface ProviderGroup {
  key: keyof Pick<WatchProviderCountry, "flatrate" | "rent" | "buy" | "ads">;
  label: string;
  className: string;
}

// Sıra: abonelik → kiralama → satın alma → reklam destekli.
const GROUPS: ProviderGroup[] = [
  {
    key: "flatrate",
    label: "Abonelikle İzle",
    className: "text-emerald-300",
  },
  {
    key: "rent",
    label: "Kirala",
    className: "text-amber-300",
  },
  {
    key: "buy",
    label: "Satın Al",
    className: "text-sky-300",
  },
  {
    key: "ads",
    label: "Reklam Destekli",
    className: "text-zinc-300",
  },
];

function sortProviders(items: WatchProviderItem[]): WatchProviderItem[] {
  return [...items].sort(
    (a, b) => (a.display_priority ?? 999) - (b.display_priority ?? 999)
  );
}

// Öncelik: TR → US → veri içeren ilk ülke (Türk kullanıcı odaklı fallback).
function pickCountry(providers: WatchProviders): WatchProviderCountry | null {
  const results = providers.results ?? {};
  const preferred = ["TR", "US"];
  for (const code of preferred) {
    const entry = results[code];
    if (
      entry &&
      (entry.flatrate?.length || entry.rent?.length || entry.buy?.length || entry.ads?.length)
    ) {
      return entry;
    }
  }
  const firstWithData = Object.values(results).find(
    (entry) =>
      entry.flatrate?.length || entry.rent?.length || entry.buy?.length || entry.ads?.length
  );
  return firstWithData ?? null;
}

function ProviderChip({
  provider,
  href,
}: {
  provider: WatchProviderItem;
  href: string;
}) {
  const logo = getTmdbImageUrl(provider.logo_path, "w92");
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`${provider.provider_name} — JustWatch`}
      className="group flex w-[76px] flex-col items-center gap-2"
    >
      <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md transition group-hover:scale-105 group-hover:border-amber-400/60 group-hover:bg-white/10">
        {logo && (
          <Image
            src={logo}
            alt={provider.provider_name}
            width={48}
            height={48}
            className="h-12 w-12 object-contain p-1"
            unoptimized
          />
        )}
      </span>
      <span className="line-clamp-2 text-center text-[11px] leading-tight font-medium text-zinc-400 transition group-hover:text-zinc-100">
        {provider.provider_name}
      </span>
    </a>
  );
}

interface WatchProvidersSectionProps {
  providers?: WatchProviders;
  title: string;
}

/**
 * "Nerede İzlenir?" bölümü: TMDB `watch/providers` verisiyle abonelik,
 * kiralama ve satın alma seçeneklerini gösterir. Veri JustWatch'tan gelir;
 * atıf satırı TMDB kullanım koşulları gereğidir.
 */
export function WatchProvidersSection({
  providers,
  title,
}: WatchProvidersSectionProps) {
  const country = providers ? pickCountry(providers) : null;
  if (!country) return null;

  const link = country.link ?? JUSTWATCH_URL;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            İzleme & Kiralama
          </div>
          <h2 className="text-xl font-black text-white sm:text-2xl">
            &ldquo;{title}&rdquo; Nerede İzlenir?
          </h2>
        </div>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/60 hover:text-amber-300"
        >
          Tüm seçenekler ↗
        </a>
      </div>

      <div className="mt-6 space-y-6">
        {GROUPS.map((group) => {
          const items = country[group.key];
          if (!items?.length) return null;
          return (
            <div key={group.key}>
              <div
                className={`mb-3 text-xs font-semibold tracking-wider uppercase ${group.className}`}
              >
                {group.label}
              </div>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                {sortProviders(items).map((provider) => (
                  <ProviderChip
                    key={provider.provider_id}
                    provider={provider}
                    href={link}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-4 text-[11px] text-zinc-500">
        <span>İzleme seçenekleri</span>
        <a
          href={JUSTWATCH_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#FFD500]/15 px-2 py-0.5 font-bold text-[#F5C518] transition hover:bg-[#FFD500]/30"
        >
          JustWatch
        </a>
        <span>tarafından sağlanır; bağlantılar JustWatch sayfasına gider.</span>
      </div>
    </section>
  );
}

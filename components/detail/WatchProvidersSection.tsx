import Image from "next/image";
import type {
  WatchProviderCountry,
  WatchProviderItem,
  WatchProviders,
} from "@/lib/tmdb/detail-types";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

/** Site Türkçe; izleme platformları öncelikle Türkiye bölgesinden okunur. */
const PROVIDER_REGION = "TR";

/** TR verisi yoksa gösterilecek yedek bölgeler (sıra öncelikli). */
const FALLBACK_REGIONS = ["US", "DE", "GB"];

/** Sık görülen bölge kodlarının Türkçe adları; olmayanlarda kod gösterilir. */
const REGION_NAMES: Record<string, string> = {
  TR: "Türkiye",
  US: "ABD",
  DE: "Almanya",
  GB: "Birleşik Krallık",
  FR: "Fransa",
  IT: "İtalya",
  ES: "İspanya",
  NL: "Hollanda",
  AT: "Avusturya",
  CA: "Kanada",
  AU: "Avustralya",
  BR: "Brezilya",
  MX: "Meksika",
  JP: "Japonya",
  KR: "Güney Kore",
  IN: "Hindistan",
};

const GROUPS: { key: "flatrate" | "rent" | "buy"; label: string }[] = [
  { key: "flatrate", label: "Abonelik" },
  { key: "rent", label: "Kirala" },
  { key: "buy", label: "Satın Al" },
];

function byDisplayPriority(a: WatchProviderItem, b: WatchProviderItem): number {
  return (a.display_priority ?? 99) - (b.display_priority ?? 99);
}

function hasProviders(country?: WatchProviderCountry): boolean {
  if (!country) return false;
  return GROUPS.some((group) => (country[group.key]?.length ?? 0) > 0);
}

function regionLabel(code: string): string {
  return REGION_NAMES[code] ?? code;
}

function ProviderChip({ provider }: { provider: WatchProviderItem }) {
  const logoUrl = getTmdbImageUrl(provider.logo_path, "w342");
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 transition hover:border-amber-400/40">
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={provider.provider_name}
          width={32}
          height={32}
          className="object-contain"
        />
      ) : (
        <div className="h-8 w-8 rounded bg-white/5" />
      )}
      <span className="text-sm font-semibold text-zinc-200">
        {provider.provider_name}
      </span>
    </div>
  );
}

/** Tek bir bölgenin abonelik / kirala / satın al çipleri. */
function RegionProviders({ country }: { country: WatchProviderCountry }) {
  return (
    <div className="space-y-4">
      {GROUPS.map((group) => {
        const items = country[group.key];
        if (!items || items.length === 0) return null;
        return (
          <div key={group.key}>
            <div className="mb-2 text-[11px] font-semibold text-zinc-500">
              {group.label}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[...items].sort(byDisplayPriority).map((provider) => (
                <ProviderChip
                  key={`${group.key}-${provider.provider_id}`}
                  provider={provider}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * "Nerede İzlenir": TMDB watch/providers verisinden Türkiye bölgesinin
 * abonelik / kiralama / satın alma platformları.
 * TR verisi yoksa verisi olan yedek bölgeler (US, DE, GB, ...) bölge
 * etiketiyle gösterilir; hiç veri yoksa bölüm gizlenir.
 */
export function WatchProvidersSection({ providers }: { providers?: WatchProviders }) {
  const results = providers?.results;
  if (!results || Object.keys(results).length === 0) return null;

  // Öncelik: Türkiye. Yoksa verisi olan yedek bölgeler.
  const fallbackRegions = Object.keys(results)
    .filter((code) => code !== PROVIDER_REGION && hasProviders(results[code]))
    .sort((a, b) => {
      const ia = FALLBACK_REGIONS.indexOf(a);
      const ib = FALLBACK_REGIONS.indexOf(b);
      if (ia !== -1 || ib !== -1) {
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      }
      return a.localeCompare(b);
    })
    .slice(0, 3);

  const trCountry = results[PROVIDER_REGION];
  if (!hasProviders(trCountry) && fallbackRegions.length === 0) return null;

  const usingFallback = !hasProviders(trCountry) && fallbackRegions.length > 0;
  const regions: { code: string; country: WatchProviderCountry }[] = usingFallback
    ? fallbackRegions.map((code) => ({ code, country: results[code] }))
    : [{ code: PROVIDER_REGION, country: trCountry as WatchProviderCountry }];

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6">
      <div className="mb-4 text-xs font-bold tracking-widest text-zinc-400 uppercase">
        Nerede İzlenir{" "}
        {usingFallback ? (
          <span className="text-zinc-600 normal-case">
            (Türkiye&apos;de listelenen platform yok — diğer bölgeler)
          </span>
        ) : (
          <span className="text-zinc-600 normal-case">(Türkiye)</span>
        )}
      </div>

      <div className={usingFallback ? "space-y-6" : "space-y-4"}>
        {regions.map(({ code, country }) => (
          <div key={code}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-bold text-zinc-300">
                {regionLabel(code)}
              </span>
              {country.link && (
                <a
                  href={country.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-zinc-500 transition hover:text-amber-300"
                >
                  Tüm platformlar →
                </a>
              )}
            </div>
            <RegionProviders country={country} />
          </div>
        ))}
      </div>

      {/* JustWatch atfı zorunlu (TMDB API kullanım koşulları). */}
      <p className="mt-4 text-[11px] text-zinc-600">
        Platform bilgileri{" "}
        <a
          href="https://www.justwatch.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline decoration-zinc-600 underline-offset-2 transition hover:text-amber-300"
        >
          JustWatch
        </a>{" "}
        tarafından sağlanır ve bölgeye göre değişebilir.
      </p>
    </section>
  );
}

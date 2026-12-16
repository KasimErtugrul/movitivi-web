import Image from "next/image";
import type { WatchProviderItem, WatchProviders } from "@/lib/tmdb/detail-types";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

/** Site Türkçe; izleme platformları Türkiye bölgesinden okunur. */
const PROVIDER_REGION = "TR";

const GROUPS: { key: "flatrate" | "rent" | "buy"; label: string }[] = [
  { key: "flatrate", label: "Abonelik" },
  { key: "rent", label: "Kirala" },
  { key: "buy", label: "Satın Al" },
];

function byDisplayPriority(a: WatchProviderItem, b: WatchProviderItem): number {
  return (a.display_priority ?? 99) - (b.display_priority ?? 99);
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

/**
 * "Nerede İzlenir": TMDB watch/providers verisinden Türkiye bölgesinin
 * abonelik / kiralama / satın alma platformları.
 * TR verisi yoksa bu yapımın Türkiye'de platformu bulunmadığı not edilir.
 */
export function WatchProvidersSection({ providers }: { providers?: WatchProviders }) {
  const results = providers?.results;
  const country = results?.[PROVIDER_REGION];
  if (!results || Object.keys(results).length === 0) return null;

  if (!country) {
    return (
      <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6">
        <div className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
          Nerede İzlenir
        </div>
        <p className="mt-3 text-sm text-zinc-500">
          Bu yapım için Türkiye&apos;de listelenen bir izleme platformu
          bulunamadı.
        </p>
      </section>
    );
  }

  const hasAny = GROUPS.some((group) => (country[group.key]?.length ?? 0) > 0);
  if (!hasAny) return null;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
          Nerede İzlenir <span className="text-zinc-600 normal-case">(Türkiye)</span>
        </div>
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

      <p className="mt-4 text-[11px] text-zinc-600">
        Platform bilgileri JustWatch tarafından sağlanır ve bölgeye göre
        değişebilir.
      </p>
    </section>
  );
}

import Image from "next/image";
import { episodeCode } from "@/lib/tv";
import type { TvDetailModel, TvNetwork } from "@/lib/tmdb/tv-types";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import { formatDateTr, formatRuntime } from "@/lib/format";
import { tvStatusLabel, tvScaleText } from "@/lib/tv";

const CARD = "rounded-3xl border border-white/10 bg-white/[0.03] p-6";

interface Fact {
  label: string;
  value: string;
}

function factList(show: TvDetailModel): Fact[] {
  const facts: Fact[] = [
    { label: "Yayın Durumu", value: tvStatusLabel(show) },
    {
      label: "İlk Yayın",
      value: formatDateTr(show.first_air_date) ?? "—",
    },
    {
      label: "Son Yayın",
      value: formatDateTr(show.last_air_date) ?? "—",
    },
  ];

  const scale = tvScaleText(show.number_of_seasons, show.number_of_episodes);
  if (scale) facts.push({ label: "Kapsam", value: scale });

  const runtime = formatRuntime(show.episode_run_time?.[0]);
  if (runtime) facts.push({ label: "Bölüm Süresi", value: runtime });

  const next = show.next_episode_to_air;
  if (next) {
    const code = episodeCode(next.episode_number, next.season_number);
    const date = formatDateTr(next.air_date ?? undefined);
    const value = [code, date].filter(Boolean).join(" • ");
    if (value) facts.push({ label: "Sonraki Bölüm", value });
  }

  facts.push({
    label: "Orijinal Dil",
    value: (show.original_language ?? "").toUpperCase() || "—",
  });

  return facts;
}

function FactGrid({ show }: { show: TvDetailModel }) {
  const facts = factList(show);

  return (
    <div className={CARD}>
      <div className="mb-4 text-xs font-bold tracking-widest text-zinc-400 uppercase">
        Dizi Künyesi
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-[11px] text-zinc-500">{fact.label}</dt>
            <dd className="mt-0.5 text-sm font-bold text-zinc-100">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {show.origin_country && show.origin_country.length > 0 && (
        <p className="mt-4 border-t border-white/10 pt-3 text-xs text-zinc-400">
          Yapım Ülkesi:{" "}
          <span className="text-zinc-200">
            {show.origin_country.join(", ").toUpperCase()}
          </span>
        </p>
      )}
    </div>
  );
}

function Companies({ show }: { show: TvDetailModel }) {
  const companies = show.production_companies ?? [];
  if (companies.length === 0) return null;

  return (
    <div className={CARD}>
      <div className="mb-3 text-xs font-semibold text-zinc-400">Yapım Şirketleri</div>
      <div className="flex flex-wrap gap-2.5">
        {companies.slice(0, 8).map((company) => {
          const logo = getTmdbImageUrl(company.logo_path, "w342");
          return (
            <div
              key={company.id}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-200"
            >
              {logo && (
                <Image
                  src={logo}
                  alt={company.name}
                  width={64}
                  height={16}
                  className="h-4 w-auto rounded bg-white/90 px-1 py-0.5 object-contain"
                />
              )}
              <span>{company.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Hero'da gösterilmeyen networkler için ikincil satır (varsa). */
function ExtraNetworks({ networks }: { networks?: TvNetwork[] }) {
  const rest = (networks ?? []).slice(4);
  if (rest.length === 0) return null;

  return (
    <div className={CARD}>
      <div className="mb-3 text-xs font-semibold text-zinc-400">
        Diğer Kanallar
      </div>
      <div className="flex flex-wrap gap-2 text-xs text-zinc-300">
        {rest.map((network) => (
          <span
            key={network.id}
            className="rounded-lg bg-white/5 px-2.5 py-1"
          >
            {network.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function TvFactSheet({ show }: { show: TvDetailModel }) {
  return (
    <div className="space-y-6">
      <FactGrid show={show} />
      <Companies show={show} />
      <ExtraNetworks networks={show.networks} />
    </div>
  );
}

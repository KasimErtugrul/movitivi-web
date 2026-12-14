import Image from "next/image";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MovieDetailModel } from "@/lib/tmdb/detail-types";

const CARD = "rounded-3xl border border-white/10 bg-white/[0.03] p-6";
const TAG = "rounded-lg bg-white/5 px-2.5 py-1 text-xs text-zinc-200";

function TagGroup({ label, items }: { label: string; items: { key: string; text: string }[] }) {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="text-xs font-semibold text-zinc-400">{label}</div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span key={item.key} className={TAG}>
            {item.text}
          </span>
        ))}
      </div>
    </div>
  );
}

function Companies({ companies }: { companies: NonNullable<MovieDetailModel["production_companies"]> }) {
  if (companies.length === 0) return null;

  return (
    <div className={CARD}>
      <div className="mb-3 text-xs font-semibold text-zinc-400">Yapım Şirketleri</div>
      <div className="flex flex-wrap gap-2.5">
        {companies.map((company) => {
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

export function ProductionInfo({ media }: { media: MovieDetailModel }) {
  const countries = (media.production_countries ?? []).map((c) => ({
    key: c.iso_3166_1,
    text: c.name,
  }));
  const languages = (media.spoken_languages ?? []).map((l, i) => ({
    key: `${l.iso_639_1}-${i}`,
    text: l.name || l.english_name || "",
  }));

  return (
    <>
      {(countries.length > 0 || languages.length > 0) && (
        <div className={`${CARD} space-y-4`}>
          <TagGroup label="Yapım Ülkeleri" items={countries} />
          <TagGroup label="Konuşulan Diller" items={languages} />
        </div>
      )}
      <Companies companies={media.production_companies ?? []} />
    </>
  );
}

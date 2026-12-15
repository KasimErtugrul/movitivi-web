import Image from "next/image";
import { departmentLabel, ageText } from "@/lib/person";
import { formatDateTr } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { PersonModel } from "@/lib/tmdb/person-types";

const CHIP = "rounded-full border border-white/10 bg-white/[0.05] px-3 py-1";
const LINK =
  "rounded-full border px-3.5 py-1.5 text-xs font-bold transition hover:brightness-110";

/** Kişi sayfasının üst bandı: profil fotoğrafı, ad, yaşam bilgileri ve bağlantılar. */
export function PersonHero({ person }: { person: PersonModel }) {
  const profile = getTmdbImageUrl(person.profile_path, "w342");
  const age = ageText(person);
  const birthday = formatDateTr(person.birthday ?? undefined);
  const deathday = formatDateTr(person.deathday ?? undefined);
  const aliases = (person.also_known_as ?? []).slice(0, 4);

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/85 to-[#070709]/40" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:flex-row sm:items-end sm:px-6 lg:px-8">
        {profile ? (
          <Image
            src={profile}
            alt={person.name}
            width={224}
            height={336}
            priority
            className="w-44 shrink-0 self-start rounded-3xl border border-white/15 shadow-2xl sm:w-56"
          />
        ) : (
          <div className="flex h-56 w-44 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] text-xs text-zinc-600 sm:w-56">
            Fotoğraf Yok
          </div>
        )}

        <div className="animate-fade-up-1">
          <span className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">
            Kişi / {departmentLabel(person.known_for_department)}
          </span>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-5xl">{person.name}</h1>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-300">
            {birthday && <span className={CHIP}>{birthday}{age ? ` • ${age}` : ""}</span>}
            {deathday && (
              <span className={`${CHIP} border-white/20`}>Vefat: {deathday}</span>
            )}
            {person.place_of_birth && <span className={CHIP}>{person.place_of_birth}</span>}
          </div>

          {aliases.length > 0 && (
            <p className="mt-3 text-xs text-zinc-500">Diğer adları: {aliases.join(" • ")}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {person.imdb_id && (
              <a
                href={`https://www.imdb.com/name/${person.imdb_id}/`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINK} border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-zinc-950`}
              >
                IMDb ↗
              </a>
            )}
            {person.homepage && (
              <a
                href={person.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINK} border-white/15 bg-white/5 text-zinc-300 hover:border-emerald-400/50 hover:text-emerald-300`}
              >
                Resmi Site ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

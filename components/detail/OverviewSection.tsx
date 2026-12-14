import { formatMoney } from "@/lib/format";
import { pickKeyCrew, revenueShare } from "@/lib/media";
import type { MovieDetailModel } from "@/lib/tmdb/detail-types";
import { ProductionInfo } from "./ProductionInfo";

const CARD = "rounded-3xl border border-white/10 bg-white/[0.03]";

function Story({ media }: { media: MovieDetailModel }) {
  const keyCrew = pickKeyCrew(media.credits?.crew);

  return (
    <div className={`${CARD} flex flex-col justify-between p-6 backdrop-blur-md sm:p-8 lg:col-span-7`}>
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Hikaye & Özet
        </div>
        <p className="text-base leading-relaxed text-zinc-200 sm:text-lg">
          {media.overview || "Bu yapım için henüz Türkçe özet eklenmemiş."}
        </p>
      </div>

      {keyCrew.length > 0 && (
        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="mb-3 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            Yaratıcı Ekip
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {keyCrew.map((person) => (
              <div key={`${person.id}-${person.job}`}>
                <div className="text-sm font-bold text-white">{person.name}</div>
                <div className="text-xs text-zinc-400">{person.job}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Financials({ media }: { media: MovieDetailModel }) {
  const budget = formatMoney(media.budget);
  const revenue = formatMoney(media.revenue);
  if (!budget && !revenue) return null;

  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-6">
      <div className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
        Gişe & Finansal Performans
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-zinc-400">Yapım Bütçesi</div>
          <div className="mt-1 text-lg font-extrabold text-zinc-100">{budget || "Bilinmiyor"}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-400">Dünya Hasılatı</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-400">{revenue || "Bilinmiyor"}</div>
        </div>
      </div>
      {budget && revenue && (
        <div className="mt-4 space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
              style={{ width: `${revenueShare(media.budget, media.revenue)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-zinc-500">
            <span>Bütçe Payı</span>
            <span>Hasılat Oranı</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function OverviewSection({ media }: { media: MovieDetailModel }) {
  return (
    <section className="grid gap-6 lg:grid-cols-12">
      <Story media={media} />
      <div className="space-y-6 lg:col-span-5">
        <Financials media={media} />
        <ProductionInfo media={media} />
      </div>
    </section>
  );
}

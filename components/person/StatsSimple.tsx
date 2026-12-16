import { BarChartH } from "@/components/stats/BarChartH";
import { BarChartV } from "@/components/stats/BarChartV";
import { DonutChart } from "@/components/stats/DonutChart";
import { StatCard } from "@/components/stats/StatCard";
import { careerYearRange, type PersonCredit } from "@/lib/person";
import type { PersonStats } from "@/lib/person-stats";

interface StatsSimpleProps {
  stats: PersonStats;
  credits: PersonCredit[];
}

/** Basit görünüm: herkesin anlayacağı 5 temel grafik. */
export function StatsSimple({ stats, credits }: StatsSimpleProps) {
  const labelStep = Math.max(1, Math.ceil(stats.byYear.length / 10));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Toplam Yapım" value={stats.total} delayMs={0} />
        <StatCard title="Ortalama Puan" value={stats.avgRating ? `★ ${stats.avgRating}` : "—"} delayMs={60} />
        <StatCard title="Kariyer Aralığı" value={careerYearRange(credits) ?? "—"} delayMs={120} />
        <StatCard title="Dizi Bölümü" value={stats.episodeTotal} hint="dizilerde toplam bölüm" delayMs={180} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <StatCard title="Film ve Dizi Dağılımı" delayMs={240}>
          <DonutChart
            slices={[
              { label: "Film", value: stats.movieCount, strokeClass: "stroke-amber-400" },
              { label: "Dizi", value: stats.tvCount, strokeClass: "stroke-sky-400" },
            ]}
            centerValue={String(stats.total)}
            centerLabel="yapım"
          />
        </StatCard>

        <StatCard title="Kamera Önü / Arkası" delayMs={300}>
          <DonutChart
            slices={[
              { label: "Kamera Önü", value: stats.castCount, strokeClass: "stroke-emerald-400" },
              { label: "Kamera Arkası", value: stats.crewCount, strokeClass: "stroke-purple-400" },
            ]}
            centerValue={String(stats.total)}
            centerLabel="kredi"
          />
        </StatCard>
      </div>

      <StatCard title="Yıllara Göre Yapım Sayısı" hint="çubuğun üzerine gelerek yıl değerini görün" delayMs={360}>
        <BarChartV data={stats.byYear} labelStep={labelStep} />
      </StatCard>

      <StatCard title="En Yüksek Puanlı Yapımlar" hint="TMDB puanına göre ilk 6" delayMs={420}>
        <BarChartH
          data={stats.topRated.map((credit) => ({ label: credit.title, value: Math.round(credit.rating * 10) / 10 }))}
          color="sky"
        />
      </StatCard>
    </div>
  );
}

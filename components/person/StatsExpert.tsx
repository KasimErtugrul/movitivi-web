import { BarChartH } from "@/components/stats/BarChartH";
import { BarChartV } from "@/components/stats/BarChartV";
import { LineChart } from "@/components/stats/LineChart";
import { StatCard } from "@/components/stats/StatCard";
import type { PersonStats } from "@/lib/person-stats";

interface StatsExpertProps {
  stats: PersonStats;
}

/** Uzman görünümü: tür, on yıl, puan dağılımı, departman ve trend analizleri. */
export function StatsExpert({ stats }: StatsExpertProps) {
  const streak = stats.longestStreak;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          title="En Verimli Yıl"
          value={stats.mostProductiveYear?.year ?? "—"}
          hint={stats.mostProductiveYear ? `${stats.mostProductiveYear.count} yapım` : undefined}
          delayMs={0}
        />
        <StatCard
          title="En Uzun Seri"
          value={streak ? `${streak.years} yıl` : "—"}
          hint={streak ? `${streak.start}–${streak.end} arası kesintisiz` : undefined}
          delayMs={60}
        />
        <StatCard
          title="Kariyer Yaş Aralığı"
          value={stats.firstAge !== null && stats.lastAge !== null ? `${stats.firstAge}–${stats.lastAge}` : "—"}
          hint="ilk ve son yapımdaki yaş"
          delayMs={120}
        />
        <StatCard title="Kredi Çeşidi" value={`${stats.castCount} / ${stats.crewCount}`} hint="kamera önü / arkası" delayMs={180} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <StatCard title="Tür Dağılımı" hint="yapımlarında en çok geçen 8 tür" delayMs={240}>
          <BarChartH data={stats.byGenre} color="emerald" />
        </StatCard>
        <StatCard title="Görev Dağılımı" hint="departmanlara göre kredi sayısı" delayMs={300}>
          <BarChartH data={stats.byDepartment} color="purple" />
        </StatCard>
        <StatCard title="On Yıllık Üretim" hint="on yıllık dönemlere göre yapım sayısı" delayMs={360}>
          <BarChartH data={stats.byDecade} color="amber" />
        </StatCard>
        <StatCard title="Puan Dağılımı" hint="TMDB puanı aralıklarına göre yapım sayısı" delayMs={420}>
          <BarChartH data={stats.ratingBuckets} color="sky" />
        </StatCard>
      </div>

      <StatCard
        title="Yıllara Göre Ortalama Puan Trendi"
        hint="her yılın yapımlarının ortalama TMDB puanı"
        delayMs={480}
      >
        <LineChart data={stats.ratingTrend} />
      </StatCard>

      {stats.byYear.length > 0 && (
        <StatCard title="Yıllık Üretim Yoğunluğu (uzun seri)" delayMs={540}>
          <BarChartV data={stats.byYear} labelStep={Math.max(1, Math.ceil(stats.byYear.length / 12))} />
        </StatCard>
      )}
    </div>
  );
}

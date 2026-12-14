"use client";

import { useState } from "react";
import { PillTabs } from "@/components/ui/PillTabs";
import { PosterCard } from "@/components/ui/PosterCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { yearOf } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MediaListResult, MovieDetailModel } from "@/lib/tmdb/detail-types";

type RelatedTab = "recommendations" | "similar";

const LIMIT = 10;

interface RelatedSectionProps {
  media: MovieDetailModel;
  mediaType: "movie" | "tv";
}

export function RelatedSection({ media, mediaType }: RelatedSectionProps) {
  const recs = (media.recommendations?.results ?? []).slice(0, LIMIT);
  const similar = (media.similar?.results ?? []).slice(0, LIMIT);
  const [tab, setTab] = useState<RelatedTab>(recs.length > 0 ? "recommendations" : "similar");

  if (recs.length === 0 && similar.length === 0) return null;

  const tabs: { id: RelatedTab; label: string }[] = [];
  if (recs.length > 0) tabs.push({ id: "recommendations", label: `Önerilenler (${recs.length})` });
  if (similar.length > 0) tabs.push({ id: "similar", label: `Benzer Yapımlar (${similar.length})` });

  const active: MediaListResult[] = tab === "recommendations" ? recs : similar;

  return (
    <section className="space-y-5">
      <SectionHeading
        eyebrow="Keşfetmeye Devam Et"
        title="İlgili Yapımlar"
        aside={<PillTabs tabs={tabs} active={tab} onChange={setTab} />}
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {active.map((item) => (
          <PosterCard
            key={item.id}
            href={`/${mediaType}/${item.id}`}
            title={item.title || item.name || item.original_title || "Başlıksız"}
            year={yearOf(item.release_date || item.first_air_date)}
            rating={item.vote_average}
            posterUrl={getTmdbImageUrl(item.poster_path, "w500")}
          />
        ))}
      </div>
    </section>
  );
}

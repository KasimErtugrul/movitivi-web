"use client";

import { HomeSection } from "./HomeSection";
import type { HomeSectionDef, HomeTab } from "@/lib/home-list-types";

interface HomeTabsProps {
  initialTab: HomeTab;
  sections: HomeSectionDef[];
}

/**
 * Ana sayfa şeritlerini URL'deki ?sekme=... parametresine göre gösterir.
 * Sekme geçişi navbar üzerinden yapılır; app/page.tsx key={initialTab}
 * sayesinde bileşen sekme değişiminde yeniden mount edilir.
 */
export function HomeTabs({ initialTab, sections }: HomeTabsProps) {
  const visible = sections.filter((section) =>
    section.tabs.includes(initialTab),
  );

  return (
    <div className="space-y-16">
      {visible.map((section) => (
        <HomeSection key={section.id} def={section} />
      ))}
    </div>
  );
}

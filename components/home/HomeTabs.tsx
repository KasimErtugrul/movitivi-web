"use client";

import { useState } from "react";
import { PillTabs } from "@/components/ui/PillTabs";
import { HomeSection } from "./HomeSection";
import type { HomeSectionDef, HomeTab } from "@/lib/home-list-types";

interface HomeTabsProps {
  initialTab: HomeTab;
  sections: HomeSectionDef[];
}

const TAB_ITEMS: { id: HomeTab; label: string }[] = [
  { id: "turkish", label: "Öne Çıkanlar" },
  { id: "movie", label: "Filmler" },
  { id: "tv", label: "Diziler" },
];

const TAB_URL: Record<HomeTab, string> = {
  turkish: "/",
  movie: "/?sekme=movie",
  tv: "/?sekme=tv",
};

/**
 * Ana sayfa şeritlerini Öne Çıkanlar (Türkçe) / Filmler / Diziler sekmelerine ayırır.
 * Sekme değişince URL güncellenir; yüklü şeritler önbellekten geri gelir.
 * Navbar üzerinden /?sekme=... istemci geçişinde bileşen yeniden mount
 * edilir (app/page.tsx key={initialTab}); böylece sekme her zaman URL ile uyumlu.
 */
export function HomeTabs({ initialTab, sections }: HomeTabsProps) {
  const [tab, setTab] = useState<HomeTab>(initialTab);
  const visible = sections.filter((section) => section.tabs.includes(tab));

  function changeTab(next: HomeTab) {
    setTab(next);
    window.history.replaceState(null, "", TAB_URL[next]);
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <PillTabs tabs={TAB_ITEMS} active={tab} onChange={changeTab} />
        <p className="text-xs text-zinc-500">
          Şeritler aşağı kaydırdıkça yüklenir
        </p>
      </div>
      <div className="space-y-16">
        {visible.map((section) => (
          <HomeSection key={section.id} def={section} />
        ))}
      </div>
    </div>
  );
}

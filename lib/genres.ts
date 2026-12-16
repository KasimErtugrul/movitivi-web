// TMDB tür id'leri için Türkçe etiketler (film + dizi birleşik liste).
export const GENRE_LABELS: Record<number, string> = {
  28: "Aksiyon",
  12: "Macera",
  16: "Animasyon",
  35: "Komedi",
  80: "Suç",
  99: "Belgesel",
  18: "Dram",
  10751: "Aile",
  14: "Fantastik",
  36: "Tarih",
  27: "Korku",
  10402: "Müzik",
  9648: "Gizem",
  10749: "Romantik",
  878: "Bilim Kurgu",
  10770: "TV Film",
  53: "Gerilim",
  10752: "Savaş",
  37: "Western",
  10759: "Aksiyon & Macera",
  10762: "Çocuk",
  10763: "Haber",
  10764: "Gerçekçi",
  10765: "Bilim Kurgu & Fantastik",
  10766: "Pembe Dizi",
  10767: "Konuşma",
  10768: "Savaş & Politika",
};

export function genreLabel(id: number): string {
  return GENRE_LABELS[id] ?? "Diğer";
}

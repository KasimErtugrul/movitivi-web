# MoviTivi – Mimari Kuralları

Amaç: tek bir dosyanın/bileşenin her şeyi yapmaya başlamasını ("tanrı kod") engellemek.
Kurallar `eslint.config.mjs` içinde **hata** olarak tanımlıdır; `npm run lint` bunları denetler.

| Kural | Limit |
| --- | --- |
| Dosya başına satır (boş/yorum hariç) | 250 |
| Fonksiyon / bileşen başına satır | 130 |
| Cyclomatic complexity | 15 |
| İç içe blok derinliği | 4 |
| Fonksiyon parametresi | 4 |

## Katmanlar

```
app/                 Sadece yönlendirme + veri çekme (sunucu). İş mantığı yok.
  api/search/        GET /api/search?q=&type=&page=
components/
  ui/                Tekrar kullanılan, veri bilmeyen küçük parçalar (PosterCard, PillTabs…)
  search/            Arama ekranı: useSearch (durum) + küçük görsel bileşenler
  detail/            Film/dizi detayı: MediaDetailClient sadece bölümleri dizer
lib/
  tmdb/              TMDB ile konuşan TEK yer (client.ts) + uç noktalar + tipler
  format.ts, media.ts, search-url.ts   Saf yardımcı fonksiyonlar
```

## Pratik kurallar

1. **Bileşen = tek sorumluluk.** Durum + veri çekme gerekiyorsa `useXxx` hook'u yaz, JSX'i ayrı tut.
2. **Bölüm = kendi dosyası.** Detay sayfasına yeni bölüm eklemek: `components/detail/YeniSection.tsx` + `MediaDetailClient`'a bir satır.
3. **TMDB'ye sadece `lib/tmdb/client.ts` dokunur.** API anahtarı başka yerde okunmaz.
4. **İstemci bileşenleri** `@/lib/tmdb/images` ve `@/lib/tmdb/types` import eder; `@/lib/tmdb` (barrel) sunucu tarafı içindir.
5. **Saf mantık (formatlama, seçim, hesaplama) bileşenin içinde değil `lib/`'de** yaşar.
6. Limit aşılırsa `eslint-disable` ile susturma; böl.

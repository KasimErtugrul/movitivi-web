// "Tümünü gör" sayfasının kaydırma konumu yönetimi:
// takip (sessionStorage'a yazım) ve geri dönüşte geri yükleme.
import type { HomeListPage } from "@/lib/home-list-types";
import { useEffect, useRef } from "react";
import type { ListCacheState } from "./list-cache";
import { readListCache, readListScroll, writeListScroll } from "./list-cache";

/** Geri yükleme döngüsünün en fazla çalışacağı kare sayısı (~2 sn). */
const RESTORE_MAX_FRAMES = 120;
/** Hedefe ulaştıktan sonra döngüyü bitirmek için gereken sabit kare sayısı. */
const RESTORE_STABLE_FRAMES = 10;

/**
 * Kaydırma konumu takibi + geri dönüşte önbellekten geri yükleme.
 *
 * Yazım tarafı:
 * - Konum yalnızca gerçek scroll olaylarında sessionStorage'a yazılır.
 * - Cleanup'ta YAZMAYIZ: geliştirme modunda React StrictMode mount sonrası
 *   bir kez cleanup çalıştırır; o anda ref 0 olduğu için kayıtlı konum
 *   silinir ve geri dönüşte restore boşa düşer. Sürekli yazım zaten son
 *   geçerli konumu saklı tutar.
 * - Film sayfasına giderken Next.js sayfayı en üste çeker (tek atlamada
 *   derinden 0'a düşüş); bu durum kullanıcı hareketi sanılmayıp kayıt
 *   0 ile ezilmez.
 *
 * Okuma tarafı (geri dönüş):
 * - Önbellekteki şerit durumu restore edildikten sonra kaydırma konumu
 *   hedefe oturana dek kare kare yeniden denenir: restore edilen öğeler
 *   render edilmeden scrollTo kırpılır (clamp) ve Chrome'un gecikmeli
 *   kendi restore denemesi araya girebilir.
 * - Kullanıcı tekerlek/dokunma/klavye ile müdahale ederse döngü durur.
 */
export function useListScrollRestore(
  id: string,
  initial: HomeListPage | null,
  restore: (cached: ListCacheState) => void
) {
  const lastScrollYRef = useRef(0);

  // Kaydırma konumunu takip et.
  useEffect(() => {
    // Mount anındaki konum taban değeri olsun (POP dönüşünde tarayıcının
    // bıraktığı konum, normal gidişte 0).
    lastScrollYRef.current = Math.round(window.scrollY);
    let queued = false;
    const onScroll = () => {
      const y = Math.round(window.scrollY);
      // Navigasyonun yaptığı tek atlamalık "en üste dön" sıfırlamasını
      // kayda geçme; kullanıcı tepesine tek atlamada zaten gelemez.
      if (y < 100 && lastScrollYRef.current - y > 500) return;
      lastScrollYRef.current = y;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        writeListScroll(id, lastScrollYRef.current);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [id]);

  // Geri dönüşte önbellekten geri yükle. Mount sonrası bir kare bekletilerek
  // yapılır: hem SSR uyumu bozulmaz hem de ilk render etkilenmez.
  const restoreRef = useRef(restore);
  useEffect(() => {
    restoreRef.current = restore;
  });
  useEffect(() => {
    const cached = readListCache(id);
    if (!cached) return;
    const serverCount = initial?.results.length ?? 0;
    if (
      cached.items.length <= serverCount &&
      cached.page <= (initial?.page ?? 0)
    ) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      restoreRef.current(cached);
      const savedScroll = readListScroll(id);
      if (savedScroll <= 0) return;

      // İçerik büyüyene ve konum hedefe oturana dek kare kare dene.
      let tries = 0;
      let stableFrames = 0;
      let stopped = false;
      const stopOnUserInput = () => {
        stopped = true;
        detach();
      };
      const detach = () => {
        window.removeEventListener("wheel", stopOnUserInput);
        window.removeEventListener("touchstart", stopOnUserInput);
        window.removeEventListener("keydown", stopOnUserInput);
      };
      window.addEventListener("wheel", stopOnUserInput, { passive: true });
      window.addEventListener("touchstart", stopOnUserInput, {
        passive: true,
      });
      window.addEventListener("keydown", stopOnUserInput, { passive: true });
      const step = () => {
        if (stopped) return;
        if (Math.abs(window.scrollY - savedScroll) <= 2) {
          stableFrames++;
          if (stableFrames >= RESTORE_STABLE_FRAMES) {
            detach();
            return;
          }
        } else {
          stableFrames = 0;
          window.scrollTo(0, savedScroll);
        }
        if (++tries < RESTORE_MAX_FRAMES) {
          requestAnimationFrame(step);
        } else {
          detach();
        }
      };
      requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [id, initial]);
}

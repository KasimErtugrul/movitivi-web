/* eslint-disable react-hooks/set-state-in-effect */
"use client";

// Çerez onay bandı: zorunlu olmayan (analitik) yükleme yalnızca "tümü" onayıyla açılır.
// Tercih localStorage'da tutulur; footer'daki "Çerez Tercihleri" bandı tekrar açar.
import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "movitivi_cookie_consent"; // 'all' | 'essential'
export const COOKIE_CONSENT_EVENT = "movitivi:cookie-consent";

export function cookieConsentGiven(): boolean {
  try {
    return localStorage.getItem(KEY) === "all";
  } catch {
    return false;
  }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(!localStorage.getItem(KEY));
    } catch {
      setVisible(true);
    }
    const reopen = () => setVisible(true);
    window.addEventListener(COOKIE_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, reopen);
  }, []);

  const save = (value: "all" | "essential") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[90] border-t border-white/10 bg-[#101014]/95 p-4 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-zinc-300">
          Zorunlu çerezler dışında analiz amaçlı çerezleri ancak onayınla kullanıyoruz.{" "}
          <Link href="/cerez-politikasi" className="font-semibold text-amber-300 underline">
            Çerez Politikası
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => save("essential")}
            className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/40"
          >
            Yalnızca Zorunlu
          </button>
          <button
            type="button"
            onClick={() => save("all")}
            className="cursor-pointer rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300"
          >
            Tümünü Kabul Et
          </button>
        </div>
      </div>
    </div>
  );
}

/** Vercel Analytics + Speed Insights yalnızca analitik onayı varsa yüklenir. */
export function OptionalScripts() {
  const [allowed, setAllowed] = useState(false);
  const [Scripts, setScripts] = useState<React.ReactNode>(null);

  useEffect(() => {
    const sync = () => setAllowed(cookieConsentGiven());
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    let alive = true;
    void Promise.all([
      import("@vercel/analytics/react"),
      import("@vercel/speed-insights/next"),
    ]).then(([analytics, speed]) => {
      if (!alive) return;
      setScripts(
        <>
          <analytics.Analytics />
          <speed.SpeedInsights />
        </>
      );
    });
    return () => {
      alive = false;
    };
  }, [allowed]);

  return Scripts;
}

"use client";

// KVKK "onay kapısı": girişli kullanıcı güncel privacy_notice + terms onayı yoksa
// tam ekran modal ile karşılaşır; onay vermeden etkileşemez. Konsent kaydı RPC ile.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { SUPABASE_READY } from "@/lib/supabase/public";
import {
  CONSENT_PRIVACY_VERSION,
  CONSENT_TERMS_VERSION,
} from "@/lib/community/format";

// Onay verilmeden de okunabilmesi / kullanılabilmesi gereken sayfalar.
const OPEN_PATHS = ["/kvkk-aydinlatma", "/kullanim-kosullari", "/gizlilik", "/cerez-politikasi", "/ayarlar"];

export function ConsentGate() {
  const pathname = usePathname();
  const [needsConsent, setNeedsConsent] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    const check = async () => {
      if (!SUPABASE_READY) return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setNeedsConsent(false);
        return;
      }

      const { data, error: readError } = await supabase
        .from("consents")
        .select("consent_type, version, accepted")
        .eq("user_id", user.id)
        .in("consent_type", ["privacy_notice", "terms"]);

      if (readError) return; // okuma hatasında yanlışlıkla onay isteme
      const rows = data ?? [];
      const okPrivacy = rows.some(
        (r) => r.consent_type === "privacy_notice" && r.version === CONSENT_PRIVACY_VERSION && r.accepted
      );
      const okTerms = rows.some(
        (r) => r.consent_type === "terms" && r.version === CONSENT_TERMS_VERSION && r.accepted
      );
      setNeedsConsent(!okPrivacy || !okTerms);
    };

    void check();
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void check(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!needsConsent || OPEN_PATHS.includes(pathname)) return null;

  const submit = async () => {
    if (!privacy || !terms) return;
    setBusy(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const first = await supabase.rpc("record_consent", {
        p_type: "privacy_notice",
        p_version: CONSENT_PRIVACY_VERSION,
        p_accepted: true,
      });
      const second = await supabase.rpc("record_consent", {
        p_type: "terms",
        p_version: CONSENT_TERMS_VERSION,
        p_accepted: true,
      });
      if (first.error || second.error) throw first.error ?? second.error;
      setNeedsConsent(false);
    } catch {
      setError("Onay kaydedilemedi; sayfayı yenileyip tekrar dene.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg space-y-5 rounded-3xl border border-white/10 bg-[#101014] p-6 sm:p-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            KVKK Onayı
          </div>
          <h2 className="text-xl font-black text-white">Devam etmeden önce onayına ihtiyacımız var</h2>
          <p className="text-sm leading-relaxed text-zinc-400">
            Hesabını kullanmak için güncel metinleri bir kez onaylaman gerekiyor. Bu
            kayıt KVKK gereği saklanır; herhangi bir etkileşim yapmadan önce alınır.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-zinc-300">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={privacy}
              onChange={(e) => setPrivacy(e.target.checked)}
              className="mt-1 accent-amber-400"
            />
            <span>
              <a href="/kvkk-aydinlatma" target="_blank" className="font-semibold text-amber-300 underline">
                Aydınlatma Metni
              </a>
              &apos;ni okudum; kişisel verilerimin işlenmesine onay veriyorum.
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-1 accent-amber-400"
            />
            <span>
              <a href="/kullanim-kosullari" target="_blank" className="font-semibold text-amber-300 underline">
                Kullanım Koşulları
              </a>
              &apos;nı kabul ediyorum.
            </span>
          </label>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={!privacy || !terms || busy}
          className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Kaydediliyor…" : "Onaylıyor ve Devam Ediyorum"}
        </button>
        <button
          type="button"
          onClick={async () => {
            await signOutAction();
            window.location.assign("/");
          }}
          className="w-full cursor-pointer text-xs text-zinc-400 underline"
        >
          Çıkış yap
        </button>
        <p className="text-center text-[11px] text-zinc-500">
          Metinleri reddedersen hesabını kullanmaya devam edemezsin; <a href="/ayarlar" className="underline">Ayarlar</a>&apos;dan hesabını silebilirsin.
        </p>
      </div>
    </div>
  );
}

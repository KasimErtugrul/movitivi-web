/* eslint-disable max-lines-per-function, react-hooks/set-state-in-effect */
"use client";

// Ayarlar: profil düzenleme, show_activity, pazarlama onayı, veri indirme, hesap silme.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction, recordConsentAction, exportMyDataAction, deleteMyAccountAction } from "@/app/actions/profile";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  CONSENT_MARKETING_VERSION,
} from "@/lib/community/format";
import type { ProfileRow, ConsentRow } from "@/types/supabase";
import { SUPABASE_READY } from "@/lib/supabase/public";

export function SettingsClient() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [consents, setConsents] = useState<ConsentRow[]>([]);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [showActivity, setShowActivity] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  const load = useCallback(async () => {
    if (!SUPABASE_READY) return;
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/giris");
      return;
    }
    const { data: p } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    const prof = p as ProfileRow | null;
    if (prof) {
      setProfile(prof);
      setUsername(prof.username);
      setDisplayName(prof.display_name ?? "");
      setAvatarUrl(prof.avatar_url ?? "");
      setShowActivity(prof.show_activity);
    }
    const { data: cs } = await supabase
      .from("consents")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    const rows = (cs ?? []) as ConsentRow[];
    setConsents(rows);
    setMarketingOptIn(
      rows.some((r) => r.consent_type === "marketing" && r.version === CONSENT_MARKETING_VERSION && r.accepted)
    );
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    const fd = new FormData();
    fd.set("username", username);
    fd.set("display_name", displayName);
    fd.set("avatar_url", avatarUrl);
    if (showActivity) fd.set("show_activity", "on");
    const res = await updateProfileAction(fd);
    setSaving(false);
    setMessage({ ok: res.ok, text: res.ok ? (res.message ?? "Kaydedildi.") : (res.message ?? "Kaydedilemedi.") });
    if (res.ok) await load();
  };

  const toggleMarketing = async (accepted: boolean) => {
    setMarketingOptIn(accepted);
    const res = await recordConsentAction("marketing", accepted);
    if (!res.ok) setMessage({ ok: false, text: res.message ?? "Onay kaydedilemedi." });
    else await load();
  };

  const exportData = async () => {
    const res = await exportMyDataAction();
    if (!res.ok) {
      setMessage({ ok: false, text: res.message ?? "Veriler indirilemedi." });
      return;
    }
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `movitivi-verilerim-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = async () => {
    if (!profile || deleteConfirm !== profile.username) return;
    const res = await deleteMyAccountAction();
    if (!res.ok) {
      setMessage({ ok: false, text: res.message ?? "Hesap silinemedi." });
      return;
    }
    window.location.assign("/?silindi=1");
  };

  if (!profile) {
    return <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">Yükleniyor…</p>;
  }

  return (
    <div className="space-y-8">
      {/* Profil düzenleme */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-black text-white">Profil Bilgileri</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kullanıcı Adı" hint="3-20 karakter; a-z, 0-9, _">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-class"
            />
          </Field>
          <Field label="Görünen Ad (isteğe bağlı)" hint="En fazla 50 karakter. Boşsa kullanıcı adın görünür.">
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              className="input-class"
            />
          </Field>
          <Field label="Avatar URL (isteğe bağlı)" hint="https:// ile başlamalı.">
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://…"
              className="input-class"
            />
          </Field>
        </div>
        <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={showActivity}
            onChange={(e) => setShowActivity(e.target.checked)}
            className="mt-1 accent-amber-400"
          />
          <span>
            <b>İzlediğin ve beğendiğin filmler herkese açık görünsün.</b>{" "}
            Kapalıyken bu bilgiler yalnızca sende görünür (varsayılan: kapalı).
          </span>
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="cursor-pointer rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
          >
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </button>
          {message && (
            <p className={`text-sm ${message.ok ? "text-emerald-300" : "text-rose-300"}`}>{message.text}</p>
          )}
        </div>
      </section>

      {/* Pazarlama onayı */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-black text-white">E-posta / Pazarlama Onayı</h2>
        <label className="flex items-center gap-3 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => toggleMarketing(e.target.checked)}
            className="accent-amber-400"
          />
          Güncellemeleri ve yeni tavsiyeleri e-postayla almak istiyorum (isteğe bağlı).
        </label>
      </section>

      {/* Onay geçmişi */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-black text-white">Onay Geçmişim</h2>
        {consents.length === 0 ? (
          <p className="text-sm text-zinc-500">Kayıt yok.</p>
        ) : (
          <ul className="space-y-1.5 text-xs text-zinc-400">
            {consents.map((c) => (
              <li key={c.id}>
                {new Date(c.created_at).toLocaleString("tr-TR")} — {c.consent_type} ({c.version}):{" "}
                <b className={c.accepted ? "text-emerald-300" : "text-rose-300"}>
                  {c.accepted ? "kabul" : "red"}
                </b>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* KVKK hakları */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-black text-white">Verilerim (KVKK)</h2>
        <button
          type="button"
          onClick={exportData}
          className="cursor-pointer rounded-full border border-sky-400/40 bg-sky-400/15 px-5 py-2 text-sm font-bold text-sky-300 transition hover:bg-sky-400 hover:text-zinc-950"
        >
          ⬇ Verilerimi İndir (.json)
        </button>

        <div className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4">
          <h3 className="text-sm font-black text-rose-200">Hesabımı Sil</h3>
          <p className="mt-1 text-xs leading-relaxed text-rose-200/80">
            Hesabın ve verilerinin tamamı <b>kalıcı olarak</b> silinir; bu işlem geri alınamaz.
            Başkalarının cevap verdiği yorumların anonim (“Silinmiş kullanıcı”) olarak kalır.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder={`Onay için kullanıcı adını yaz: ${profile.username}`}
              className="flex-1 rounded-xl border border-rose-400/40 bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={deleteAccount}
              disabled={deleteConfirm !== profile.username}
              className="cursor-pointer rounded-full bg-rose-500 px-5 py-2 text-sm font-bold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Hesabımı Sil
            </button>
          </div>
          {message && !message.ok && <p className="mt-2 text-sm text-rose-200">{message.text}</p>}
        </div>
      </section>

      <style jsx global>{`
        .input-class {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.05);
          padding: 0.625rem 1rem;
          font-size: 0.875rem;
          color: #f4f4f5;
          outline: none;
        }
        .input-class:focus {
          border-color: rgba(251, 191, 36, 0.6);
        }
      `}</style>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-xs font-semibold text-zinc-300">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-zinc-500">{hint}</span>}
    </label>
  );
}

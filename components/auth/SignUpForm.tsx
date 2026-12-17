"use client";

import Link from "next/link";
import { useCallback, useEffect, useActionState } from "react";
import { signUpAction, type AuthResult } from "@/app/actions/auth";

const initial: AuthResult = { ok: false };

export function SignUpForm() {
  const wrapped = useCallback((prev: AuthResult, fd: FormData) => signUpAction(fd), []);
  const [state, action, pending] = useActionState(wrapped, initial);

  useEffect(() => {
    if (state.ok && state.redirectTo) window.location.assign(state.redirectTo);
  }, [state]);

  if (state.ok) {
    return (
      <div className="space-y-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-sm text-emerald-200">
        <p className="font-semibold">Neredeyse hazır!</p>
        <p>
          Kutuna bir doğrulama bağlantısı gönderdik. Bağlantıya tıklayınca hesabın
          doğrulanır ve otomatik giriş yaparsın. Gelmediyse spam klasörüne de bak.
        </p>
        <Link
          href="/giris"
          className="inline-block rounded-full bg-emerald-400 px-4 py-1.5 font-bold text-zinc-950"
        >
          Giriş sayfasına dön
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1 block text-xs font-semibold text-zinc-300">
          Kullanıcı Adı
        </label>
        <input
          id="username"
          name="username"
          required
          pattern="[a-z0-9_]{3,20}"
          title="3-20 karakter; sadece küçük harf, rakam ve alt çizgi"
          placeholder="movitivifan"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-zinc-500">
          Profil sayfanın adresi: /profil/kullaniciadi. Sonradan değiştirilebilir.
        </p>
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-xs font-semibold text-zinc-300">
          E-posta
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-xs font-semibold text-zinc-300">
          Şifre
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-zinc-500">En az 8 karakter.</p>
      </div>

      {/* KVKK: onay kutuları boş gelir; işaretlenmeden kayıt olunamaz. */}
      <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-zinc-300">
        <label className="flex items-start gap-2.5">
          <input type="checkbox" name="consent_privacy" className="mt-0.5 accent-amber-400" required />
          <span>
            <a href="/kvkk-aydinlatma" target="_blank" className="font-semibold text-amber-300 underline">
              Aydınlatma Metni
            </a>
            &apos;ni okudum; kişisel verilerimin işlenmesine onay veriyorum.
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input type="checkbox" name="consent_terms" className="mt-0.5 accent-amber-400" required />
          <span>
            <a href="/kullanim-kosullari" target="_blank" className="font-semibold text-amber-300 underline">
              Kullanım Koşulları
            </a>
            &apos;nı kabul ediyorum.
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input type="checkbox" name="consent_marketing" className="mt-0.5 accent-amber-400" />
          <span>
            <em>(İsteğe bağlı)</em> Yeni tavsiyeler ve güncellemeler hakkında e-posta almak istiyorum.
          </span>
        </label>
      </div>

      {state.message && (
        <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-2.5 text-sm text-rose-200">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 transition hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Kayıt yapılıyor…" : "Üye Ol"}
      </button>
    </form>
  );
}

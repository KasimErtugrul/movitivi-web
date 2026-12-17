"use client";

import { useCallback, useActionState } from "react";
import { signInAction, signInWithGoogleAction, type AuthResult } from "@/app/actions/auth";

const initial: AuthResult = { ok: false };

export function SignInForm({ confirmError }: { confirmError?: boolean }) {
  const wrapped = useCallback((prev: AuthResult, fd: FormData) => signInAction(fd), []);
  const [state, action, pending] = useActionState(wrapped, initial);

  // DİKKAT: iki form YANYANA olmalı; form içi form HTML'de geçersizdir ve
  // Google butonu dış formu submit eder. En dış div, iki form kardeş durur.
  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        {confirmError && (
          <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
            E-posta doğrulama bağlantısı geçersiz olabilir. Lütfen bağlantıyı yeniden isteyin.
          </p>
        )}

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
            autoComplete="current-password"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
          />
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
          {pending ? "Giriş yapılıyor…" : "Giriş Yap"}
        </button>
      </form>

      <form action={signInWithGoogleAction}>
        <button
          type="submit"
          className="w-full cursor-pointer rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-bold text-zinc-100 transition hover:border-white/40"
        >
          Google ile devam et
        </button>
      </form>
    </div>
  );
}

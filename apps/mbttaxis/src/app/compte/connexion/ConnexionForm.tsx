"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { login, resendVerification, type AuthState } from "../../actions/auth";

const initial: AuthState = { ok: false };

export function ConnexionForm() {
  const [state, action, pending] = useActionState(login, initial);
  const [resendState, setResendState] = useState<AuthState | null>(null);
  const [resending, startResend] = useTransition();

  function handleResend() {
    if (!state.unverifiedEmail) return;
    startResend(async () => {
      const res = await resendVerification(state.unverifiedEmail!);
      setResendState(res);
    });
  }

  return (
    <form action={action} className="space-y-1">
      <div className="form-field">
        <label htmlFor="email">Adresse e-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@exemple.be"
        />
      </div>

      <div className="form-field">
        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>

      <div className="flex justify-end">
        <Link href="/compte/mot-de-passe-oublie" className="text-sm text-brand hover:underline">
          Mot de passe oublié ?
        </Link>
      </div>

      {state.message && !state.ok && (
        <div className="form-error !mt-3 space-y-2">
          <p>{state.message}</p>
          {state.unverifiedEmail && (
            <div>
              {resendState?.ok ? (
                <p className="font-medium text-emerald-700">{resendState.message}</p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="font-semibold underline hover:no-underline disabled:opacity-60"
                >
                  {resending ? "Envoi en cours…" : "Renvoyer le lien de vérification"}
                </button>
              )}
              {resendState && !resendState.ok && resendState.message && (
                <p className="mt-1">{resendState.message}</p>
              )}
            </div>
          )}
        </div>
      )}

      <button type="submit" className="btn btn-primary w-full !mt-6" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}

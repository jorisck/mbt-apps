"use client";

import { useActionState } from "react";
import type { ProfileOut } from "@mbt/api-client/auth";
import { updateProfile, type AuthState } from "../../actions/auth";

const initial: AuthState = { ok: false };

const inputClass =
  "h-12 w-full rounded-xl border border-brand-border bg-brand-surface px-3.5 text-[14px] text-brand-dark transition-all placeholder:text-slate-400 focus:border-brand-dark focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgba(249,205,26,0.25)]";

const errorClass = "mt-1 text-[12px] text-red-600";

export function ProfilForm({ profile }: { profile: ProfileOut }) {
  const [state, action, pending] = useActionState(updateProfile, initial);

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="first_name"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
          >
            Prénom <span className="text-red-500">*</span>
          </label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            required
            defaultValue={profile.first_name}
            autoComplete="given-name"
            className={inputClass}
          />
          {state.errors?.first_name?.[0] && (
            <p className={errorClass}>{state.errors.first_name[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="last_name"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
          >
            Nom <span className="text-red-500">*</span>
          </label>
          <input
            id="last_name"
            name="last_name"
            type="text"
            required
            defaultValue={profile.last_name}
            autoComplete="family-name"
            className={inputClass}
          />
          {state.errors?.last_name?.[0] && (
            <p className={errorClass}>{state.errors.last_name[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
        >
          Adresse e-mail
        </label>
        <div className="relative">
          <input
            id="email"
            type="email"
            value={profile.email}
            disabled
            className={`${inputClass} cursor-not-allowed opacity-70 pr-24`}
          />
          {profile.email_verified && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
              <i className="fa fa-check-circle" aria-hidden />
              Vérifié
            </span>
          )}
        </div>
        <p className="mt-1 text-[12px] text-brand-muted">
          Pour modifier votre adresse e-mail, contactez notre support.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
          >
            Téléphone <span className="text-red-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            defaultValue={profile.phone}
            autoComplete="tel"
            placeholder="+32 4XX XX XX XX"
            className={inputClass}
          />
          {state.errors?.phone?.[0] && (
            <p className={errorClass}>{state.errors.phone[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="language"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
          >
            Langue préférée
          </label>
          <select
            id="language"
            name="language"
            defaultValue={profile.language}
            className={inputClass}
          >
            <option value="fr">Français (FR)</option>
            <option value="nl">Nederlands (NL)</option>
            <option value="en">English (EN)</option>
          </select>
          {state.errors?.language?.[0] && (
            <p className={errorClass}>{state.errors.language[0]}</p>
          )}
        </div>
      </div>

      {state.message && (
        <div
          className={`rounded-xl border px-4 py-3 text-[13px] ${
            state.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <i
            className={`fa ${state.ok ? "fa-check-circle" : "fa-exclamation-circle"} mr-2`}
            aria-hidden
          />
          {state.message}
        </div>
      )}

      <div className="flex items-center justify-end pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-brand-yellow px-6 py-3 text-[14px] font-bold text-brand-charcoal shadow-[0_4px_16px_rgba(249,205,26,0.35)] transition-all hover:-translate-y-0.5 hover:bg-brand-yellow-dark disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : "Enregistrer les modifications"}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useActionState, useState } from "react";
import type { DemandeOut } from "@mbt/api-client/auth";
import { updateDemande, type AuthState } from "../../../actions/auth";

const initial: AuthState = { ok: false };

const inputClass =
  "h-11 w-full rounded-xl border border-brand-border bg-brand-surface px-3.5 text-[14px] text-brand-dark transition-all placeholder:text-slate-400 focus:border-brand-dark focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgba(249,205,26,0.25)]";

const errorClass = "mt-1 text-[12px] text-red-600";

function splitBrusselsDateTime(raw: string | null | undefined): { date: string; time: string } {
  if (!raw) return { date: "", time: "" };
  const fr = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/);
  if (fr) {
    const [, dd, mm, yyyy, hh = "09", min = "00"] = fr;
    return { date: `${yyyy}-${mm}-${dd}`, time: `${hh}:${min}` };
  }
  return { date: "", time: "" };
}

export function EditDemandeForm({ demande }: { demande: DemandeOut }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateDemande, initial);

  const pickup = splitBrusselsDateTime(demande.pickup_at);
  const ret = splitBrusselsDateTime(demande.return_at);
  const pickupAddr = (demande.pickup_address as { formatted?: string }).formatted ?? "";
  const dropoffAddr = (demande.dropoff_address as { formatted?: string }).formatted ?? "";

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-5 py-2.5 text-[13px] font-semibold text-brand-dark transition-colors hover:border-brand-dark hover:bg-brand-surface"
      >
        <i className="fa fa-pencil" aria-hidden />
        Modifier la demande
      </button>
    );
  }

  return (
    <div className="mb-6 rounded-[24px] border border-brand-dark/20 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-[16px] font-bold text-brand-dark">Modifier la demande</h2>
          <p className="text-[12px] text-brand-muted">
            Modifiable tant que votre demande n’a pas encore été confirmée.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-full border border-brand-border px-3 py-1.5 text-[12px] font-medium text-slate-600 hover:border-brand-dark hover:text-brand-dark"
        >
          Fermer
        </button>
      </div>

      <form action={action} className="space-y-4">
        <input type="hidden" name="demande_id" value={demande.id} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Date de départ *
            </label>
            <input type="date" name="pickup_date" required defaultValue={pickup.date} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Heure de départ *
            </label>
            <input type="time" name="pickup_time" required defaultValue={pickup.time} className={inputClass} />
          </div>
        </div>
        {state.errors?.pickup_at?.[0] && <p className={errorClass}>{state.errors.pickup_at[0]}</p>}

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Adresse de départ *
          </label>
          <input type="text" name="pickup_address" required defaultValue={pickupAddr} className={inputClass} />
          {state.errors?.pickup_address?.[0] && <p className={errorClass}>{state.errors.pickup_address[0]}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Instructions de prise en charge
          </label>
          <input
            type="text"
            name="pickup_instructions"
            defaultValue={demande.pickup_instructions ?? ""}
            placeholder="Sonnette, étage, entrée spécifique…"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Destination *
          </label>
          <input type="text" name="dropoff_address" required defaultValue={dropoffAddr} className={inputClass} />
          {state.errors?.dropoff_address?.[0] && <p className={errorClass}>{state.errors.dropoff_address[0]}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Date retour (optionnel)
            </label>
            <input type="date" name="return_date" defaultValue={ret.date} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Heure retour
            </label>
            <input type="time" name="return_time" defaultValue={ret.time} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Passagers *
            </label>
            <input
              type="number"
              name="passenger_count"
              min={1}
              max={8}
              required
              defaultValue={demande.passenger_count}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Commentaire / remarques
          </label>
          <textarea
            name="comment"
            rows={3}
            defaultValue={demande.comment ?? ""}
            className="w-full rounded-xl border border-brand-border bg-brand-surface p-3.5 text-[14px] text-brand-dark focus:border-brand-dark focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgba(249,205,26,0.25)]"
          />
        </div>

        {state.message && (
          <div
            className={`rounded-xl border px-4 py-3 text-[13px] ${
              state.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {state.message}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full border border-brand-border px-5 py-2.5 text-[13px] font-semibold text-slate-600 hover:border-brand-dark hover:text-brand-dark"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-brand-yellow px-6 py-2.5 text-[14px] font-bold text-brand-charcoal hover:bg-brand-yellow-dark disabled:opacity-60"
          >
            {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireAuth } from "../../lib/auth-session";
import { AccountShell } from "../../components/AccountShell";

export const metadata: Metadata = {
  title: "Mon compte — Handycab",
};

export default async function ComptePage() {
  const { profile } = await requireAuth();

  return (
    <AccountShell
      firstName={profile.first_name}
      lastName={profile.last_name}
      email={profile.email}
    >
      <div className="space-y-6">
        {/* Welcome header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              Tableau de bord
            </p>
            <h1 className="text-[26px] font-bold text-brand-dark">
              Bonjour, {profile.first_name}
            </h1>
          </div>
          {profile.email_verified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] font-semibold text-emerald-700">
              <i className="fa fa-check-circle" aria-hidden />
              Compte vérifié
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[12px] font-semibold text-amber-800">
              <i className="fa fa-exclamation-triangle" aria-hidden />
              E-mail non vérifié
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/demande"
            className="flex items-center gap-4 rounded-[24px] border border-brand-border bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-dark"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-yellow">
              <i className="fa fa-taxi text-[20px] text-brand-charcoal" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-brand-dark">Nouvelle demande</p>
              <p className="text-[13px] text-brand-muted">Réserver un taxi adapté</p>
            </div>
            <i className="fa fa-angle-right ml-auto text-brand-muted" aria-hidden />
          </Link>

          <Link
            href="/compte/demandes"
            className="flex items-center gap-4 rounded-[24px] border border-brand-border bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-dark"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-surface">
              <i className="fa fa-list-alt text-[20px] text-brand-dark" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-brand-dark">Mes demandes</p>
              <p className="text-[13px] text-brand-muted">Consulter mes réservations</p>
            </div>
            <i className="fa fa-angle-right ml-auto text-brand-muted" aria-hidden />
          </Link>
        </div>

        {/* Profile summary card */}
        <div className="rounded-[24px] border border-brand-border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-[16px] font-bold text-brand-dark">
              Informations personnelles
            </h2>
            <Link
              href="/compte/profil"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border px-3.5 py-1.5 text-[12px] font-semibold text-brand-dark transition-colors hover:border-brand-dark hover:bg-brand-surface"
            >
              <i className="fa fa-pencil" aria-hidden />
              Modifier
            </Link>
          </div>

          {[
            { label: "Prénom", value: profile.first_name },
            { label: "Nom", value: profile.last_name },
            { label: "E-mail", value: profile.email },
            { label: "Téléphone", value: profile.phone },
            { label: "Langue", value: profile.language.toUpperCase() },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 border-b border-brand-border py-3 last:border-0"
            >
              <span className="text-[12px] font-semibold uppercase tracking-wider text-brand-muted">
                {label}
              </span>
              <span className="truncate text-[14px] text-brand-dark">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </AccountShell>
  );
}

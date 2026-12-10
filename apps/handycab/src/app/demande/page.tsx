import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountShell } from "../../components/AccountShell";
import { DemandeForm } from "../../components/DemandeForm";
import { getAuthenticatedProfile } from "../../lib/auth-session";

export const metadata: Metadata = {
  title: "Demande de taxi PMR — Handycab",
  description:
    "Remplissez notre formulaire pour réserver un taxi adapté PMR à Bruxelles. Véhicule accessible, chauffeur formé, tarif réglementé.",
  robots: { index: true, follow: true },
};

function DemandeContent({
  profile,
}: {
  profile: { firstName: string; lastName: string; phone: string; email: string } | null;
}) {
  return (
    <>
      {/* Page intro */}
      <div className="mb-10 max-w-2xl">
        {profile && (
          <div className="mb-4">
            <Link
              href="/compte"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-accent hover:underline"
            >
              ← Mon compte
            </Link>
          </div>
        )}
        <span className="mb-2.5 block text-[11px] font-bold uppercase tracking-widest text-slate-500">
          Réservation en ligne
        </span>
        <h1 className="font-display text-[32px] font-extrabold tracking-tight text-brand-dark sm:text-[42px]">
          Réserver un taxi adapté PMR
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-slate-600">
          Remplissez le formulaire ci-dessous. Notre équipe vous confirme la course et peut répondre
          à toutes vos questions spécifiques.
        </p>

        {/* Quick trust badges */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          {[
            "Véhicule accessible homologué RBC",
            "Chauffeur formé PMR",
            "Tarif conventionné — éligible mutuelle",
          ].map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow" />
              {badge}
            </span>
          ))}
        </div>
      </div>

      <DemandeForm profile={profile} />

      {/* Alternative channels */}
      <div className="mt-12 rounded-2xl border border-brand-border bg-white p-6">
        <p className="text-[14px] text-slate-600">
          <span className="font-semibold text-brand-dark">Préférez-vous nous appeler ? </span>
          Notre ligne dédiée PMR est disponible du lundi au vendredi de 8h à 18h :{" "}
          <a
            href="tel:+3223153100"
            className="font-semibold text-brand-accent hover:underline"
          >
            02 315 31 00
          </a>
          .
        </p>
      </div>
    </>
  );
}

async function DemandePageInner() {
  const profile = await getAuthenticatedProfile();

  if (profile) {
    return (
      <AccountShell
        firstName={profile.first_name}
        lastName={profile.last_name}
        email={profile.email}
      >
        <DemandeContent
          profile={{
            firstName: profile.first_name,
            lastName: profile.last_name,
            phone: profile.phone,
            email: profile.email,
          }}
        />
      </AccountShell>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-36 md:pt-44">
      <DemandeContent profile={null} />
    </div>
  );
}

function DemandeFallback() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-36 md:pt-44">
      <div
        aria-busy="true"
        aria-label="Chargement du formulaire de réservation"
        className="h-[520px] animate-pulse rounded-2xl border border-brand-border bg-brand-surface"
      />
    </div>
  );
}

export default function DemandePage() {
  return (
    <Suspense fallback={<DemandeFallback />}>
      <DemandePageInner />
    </Suspense>
  );
}

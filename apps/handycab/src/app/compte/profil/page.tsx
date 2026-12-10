import type { Metadata } from "next";
import Link from "next/link";
import { requireAuth } from "../../../lib/auth-session";
import { AccountShell } from "../../../components/AccountShell";
import { ProfilForm } from "./ProfilForm";

export const metadata: Metadata = {
  title: "Mon profil — Handycab",
};

export default async function ProfilPage() {
  const { profile } = await requireAuth();

  return (
    <AccountShell
      firstName={profile.first_name}
      lastName={profile.last_name}
      email={profile.email}
    >
      <div className="mb-6">
        <div className="mb-3">
          <Link
            href="/compte"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-accent hover:underline"
          >
            ← Mon compte
          </Link>
        </div>
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-brand-muted">
          Mon compte
        </p>
        <h1 className="text-[26px] font-bold text-brand-dark">Mon profil</h1>
        <p className="mt-1 text-[14px] text-brand-muted">
          Mettez à jour vos coordonnées personnelles en cas d’erreur ou de changement.
        </p>
      </div>

      <div className="rounded-[24px] border border-brand-border bg-white p-6 sm:p-8 shadow-sm">
        <ProfilForm profile={profile} />
      </div>
    </AccountShell>
  );
}

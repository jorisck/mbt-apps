import type { Metadata } from "next";
import Link from "next/link";
import { requireAuth } from "../../../../lib/auth-session";
import { createAuthClient, type DemandeOut } from "@mbt/api-client/auth";
import { AccountShell } from "../../../../components/AccountShell";
import { EditDemandeForm } from "./EditDemandeForm";

export const metadata: Metadata = {
  title: "Détail de la demande — Handycab",
};

const STATUS_LABELS: Record<string, string> = {
  received: "Demande reçue",
  in_review: "En cours d’examen",
  confirmed: "Confirmée",
  pending: "En attente",
  accepted: "Acceptée",
  refused: "Refusée",
  cancelled: "Annulée",
  in_progress: "En cours",
  completed: "Terminée",
};

const STATUS_COLORS: Record<string, string> = {
  received: "bg-brand-yellow text-brand-charcoal border border-brand-yellow-dark/30 shadow-xs",
  in_review: "bg-blue-100 text-blue-800 border border-blue-200",
  confirmed: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  pending: "bg-amber-100 text-amber-800 border border-amber-200",
  accepted: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  refused: "bg-red-100 text-red-700 border border-red-200",
  cancelled: "bg-slate-100 text-slate-600 border border-slate-200",
  in_progress: "bg-blue-100 text-blue-700 border border-blue-200",
  completed: "bg-brand-surface text-brand-muted border border-brand-border",
};

const SERVICE_LABELS: Record<string, string> = {
  pmr: "Taxi PMR",
  vsl: "Transport VSL",
  daily: "Taxi quotidien",
  business: "Taxi entreprise",
};

function formatDateTime(raw: string | null | undefined): string {
  if (!raw) return "—";
  const fr = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/);
  if (fr) {
    const [, dd, mm, yyyy, hh = "00", min = "00"] = fr;
    const dt = new Date(Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min)));
    return dt.toLocaleString("fr-BE", {
      timeZone: "UTC",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return raw;
  return dt.toLocaleString("fr-BE", {
    timeZone: "Europe/Brussels",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between gap-4 border-b border-brand-border py-3 last:border-0">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
        {label}
      </span>
      <span className="text-[14px] text-brand-dark text-right">{value}</span>
    </div>
  );
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function DemandePage({ params }: Props) {
  const { id } = await params;
  const { accessToken, profile } = await requireAuth();

  const client = createAuthClient({
    baseUrl: process.env.API_URL ?? "http://api.localhost:8000",
    apiKey: process.env.API_BFF_KEY,
  });

  const result = await client.getDemande(accessToken, id);

  if (!result.ok) {
    return (
      <AccountShell
        firstName={profile.first_name}
        lastName={profile.last_name}
        email={profile.email}
      >
        <div className="mx-auto max-w-md py-12 text-center">
          <h1 className="text-[28px] font-bold text-brand-dark mb-4">Demande introuvable</h1>
          <p className="text-brand-muted mb-6">
            Cette demande n'existe pas ou ne vous appartient pas.
          </p>
          <Link
            href="/compte/demandes"
            className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-6 py-3 text-[14px] font-bold text-brand-charcoal hover:bg-brand-yellow-dark transition-colors"
          >
            Mes demandes
          </Link>
        </div>
      </AccountShell>
    );
  }

  const d: DemandeOut = result.data;
  const statusLabel = STATUS_LABELS[d.status] ?? d.status;
  const statusColor = STATUS_COLORS[d.status] ?? "bg-brand-surface text-brand-muted";
  const serviceLabel = SERVICE_LABELS[d.service] ?? d.service;
  const pickupAddress = (d.pickup_address as { formatted?: string }).formatted ?? "—";
  const dropoffAddress = (d.dropoff_address as { formatted?: string }).formatted ?? "—";
  const canEdit = d.status === "received" || d.status === "in_review";
  const canCancel = d.status === "received" || d.status === "in_review" || d.status === "confirmed" || d.status === "pending" || d.status === "accepted";

  const needsEntries = d.needs
    ? Object.entries(d.needs).filter(([, v]) => v !== null && v !== undefined && v !== false && v !== "")
    : [];

  const NEED_LABELS: Record<string, string> = {
    mobility_aid: "Aide à la mobilité",
    companions: "Accompagnants",
    door_to_door: "Assistance porte-à-porte",
    notes: "Précisions",
    wheelchair: "Fauteuil roulant",
    wheelchair_type: "Type de fauteuil",
    ramp: "Rampe d’accès",
    companion: "Accompagnant",
    companion_count: "Nombre d’accompagnants",
    assistance: "Assistance porte-à-porte",
    oxygen: "Oxygène",
    luggage: "Bagages",
    mutuelle: "Mutuelle",
    prescription: "Prescription médicale",
  };

  const NEED_VALUE_LABELS: Record<string, string> = {
    none: "Aucune",
    walking_aid: "Déambulateur / canne",
    manual_wheelchair: "Fauteuil roulant manuel",
    electric_wheelchair: "Fauteuil roulant électrique",
    other: "Autre",
  };

  return (
    <AccountShell
      firstName={profile.first_name}
      lastName={profile.last_name}
      email={profile.email}
    >
      <div className="mb-6 flex items-center gap-4">
        <Link href="/compte" className="text-[13px] font-semibold text-brand-accent hover:underline">
          ← Mon compte
        </Link>
        <span className="text-brand-muted">/</span>
        <Link href="/compte/demandes" className="text-[13px] font-semibold text-brand-accent hover:underline">
          Mes demandes
        </Link>
      </div>

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-mono text-brand-muted">
              {d.reference} · Créée le {formatDateTime(d.created_at)}
            </span>
            <h1 className="text-[28px] font-bold text-brand-dark">{serviceLabel}</h1>
          </div>
          <span className={`shrink-0 rounded-full px-4 py-1.5 text-[12px] font-bold ${statusColor}`}>
            {statusLabel}
          </span>
        </div>

        {/* Formulaire de modification si non encore acceptée */}
        {canEdit && (
          <div className="mb-4">
            <EditDemandeForm demande={d} />
          </div>
        )}

        {/* Trajet */}
        <div className="rounded-[24px] border border-brand-border bg-white p-6 shadow-sm mb-4">
          <h2 className="text-[15px] font-bold text-brand-dark mb-2">Trajet</h2>
          <InfoRow label="Départ prévu" value={formatDateTime(d.pickup_at)} />
          <InfoRow label="Adresse de départ" value={pickupAddress} />
          {d.pickup_instructions && (
            <InfoRow label="Instructions de prise en charge" value={d.pickup_instructions} />
          )}
          <InfoRow label="Destination" value={dropoffAddress} />
          {d.return_at && (
            <InfoRow label="Retour prévu" value={formatDateTime(d.return_at)} />
          )}
          <InfoRow label="Nombre de passagers" value={String(d.passenger_count)} />
        </div>

        {/* Besoins spécifiques & commentaire */}
        {(needsEntries.length > 0 || d.comment) && (
          <div className="rounded-[24px] border border-brand-border bg-white p-6 shadow-sm mb-4">
            <h2 className="text-[15px] font-bold text-brand-dark mb-2">
              Besoins & remarques
            </h2>
            {needsEntries.map(([key, val]) => (
              <InfoRow
                key={key}
                label={NEED_LABELS[key] ?? key.replace(/_/g, " ")}
                value={
                  val === true
                    ? "Oui"
                    : typeof val === "string" && NEED_VALUE_LABELS[val]
                      ? NEED_VALUE_LABELS[val]
                      : String(val)
                }
              />
            ))}
            {d.comment && <InfoRow label="Commentaire" value={d.comment} />}
          </div>
        )}

        {/* Coordonnées passager */}
        {(d.passenger_first_name || d.passenger_last_name || d.passenger_phone || d.passenger_email) && (
          <div className="rounded-[24px] border border-brand-border bg-white p-6 shadow-sm mb-4">
            <h2 className="text-[15px] font-bold text-brand-dark mb-2">Passager</h2>
            <InfoRow
              label="Nom"
              value={[d.passenger_first_name, d.passenger_last_name].filter(Boolean).join(" ")}
            />
            <InfoRow label="Téléphone" value={d.passenger_phone} />
            <InfoRow label="E-mail" value={d.passenger_email} />
          </div>
        )}

        {/* Motif refus/annulation */}
        {d.refusal_reason && (
          <div className="mb-4 rounded-[20px] border border-red-200 bg-red-50 p-5">
            <p className="text-[13px] font-bold text-red-700 mb-1">Motif de refus</p>
            <p className="text-[13px] text-red-600">{d.refusal_reason}</p>
          </div>
        )}
        {d.cancellation_reason && (
          <div className="mb-4 rounded-[20px] border border-slate-200 bg-slate-50 p-5">
            <p className="text-[13px] font-bold text-slate-700 mb-1">Motif d'annulation</p>
            <p className="text-[13px] text-slate-600">{d.cancellation_reason}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/demande"
            className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-6 py-3 text-[14px] font-bold text-brand-charcoal hover:bg-brand-yellow-dark transition-colors"
          >
            Nouvelle demande
          </Link>
          {canCancel && (
            <Link
              href={`/compte/demandes/${d.id}/annuler`}
              className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-6 py-3 text-[14px] font-semibold text-brand-dark hover:border-brand-dark transition-colors"
            >
              Annuler cette demande
            </Link>
          )}
        </div>
    </AccountShell>
  );
}
